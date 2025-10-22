import { Router } from "express";
import { requireAuth } from "../middlewares/auth";
import {
  getMeService,
  updateProfileService,
  changePasswordService,
  setAvatarUrlService,
  getSettingsService,
  updateSettingsService,
  deleteAccountService,
  listSessionsService,
  revokeSessionService,
} from "../services/profile.service";
import {
  updateProfileSchema,
  changePasswordSchema,
  updateSettingsSchema,
} from "../validators/profile.validators";
import multer from "multer";
const upload = multer({ dest: "uploads/" });

const r = Router();
r.use(requireAuth);

// Me
r.get("/me", async (req, res, next) => {
  try {
    const userId = (req as any).user.id as string;
    const me = await getMeService(userId);
    res.json({ success: true, data: me });
  } catch (e) {
    next(e);
  }
});

r.put("/me", async (req, res, next) => {
  try {
    const userId = (req as any).user.id as string;
    const body = updateProfileSchema.parse(req.body);

    const patch = {
      name:
        typeof body.displayName !== "undefined" ? body.displayName : undefined,
      phone: typeof body.phone !== "undefined" ? body.phone : undefined,
      bio: typeof body.bio !== "undefined" ? body.bio : undefined,
      locale: typeof body.locale !== "undefined" ? body.locale : undefined,
      avatarUrl:
        typeof body.avatarUrl !== "undefined" ? body.avatarUrl : undefined,
    };

    const updated = await updateProfileService(userId, patch);
    res.json({ success: true, data: updated });
  } catch (e) {
    next(e);
  }
});

// Change password
r.put("/me/password", async (req, res, next) => {
  try {
    const userId = (req as any).user.id as string;
    const { oldPassword, newPassword } = changePasswordSchema.parse(req.body);
    await changePasswordService(userId, oldPassword, newPassword);
    res.json({ success: true });
  } catch (e) {
    next(e);
  }
});

// Avatar upload
r.post("/me/avatar", upload.single("avatar"), async (req, res, next) => {
  try {
    const userId = (req as any).user.id as string;
    if (!req.file)
      return res
        .status(400)
        .json({ success: false, message: "No file uploaded" });
    const url = `/uploads/${req.file.filename}`;
    await setAvatarUrlService(userId, url);
    res.json({ success: true, data: { url } });
  } catch (e) {
    next(e);
  }
});

// Settings
r.get("/settings", async (req, res, next) => {
  try {
    const userId = (req as any).user.id as string;
    const s = await getSettingsService(userId);
    res.json({ success: true, data: s });
  } catch (e) {
    next(e);
  }
});

r.put("/settings", async (req, res, next) => {
  try {
    const userId = (req as any).user.id as string;
    const body = updateSettingsSchema.parse(req.body);
    const s = await updateSettingsService(userId, body);
    res.json({ success: true, data: s });
  } catch (e) {
    next(e);
  }
});

// Account delete
r.delete("/account", async (req, res, next) => {
  try {
    const userId = (req as any).user.id as string;
    await deleteAccountService(userId);
    res.status(204).json({ success: true });
  } catch (e) {
    next(e);
  }
});


export default r;
