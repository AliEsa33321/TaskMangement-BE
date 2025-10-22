import * as svc from "./user.service";

export async function me(req: any, res: any) {
  const id = req.user.id as string;
  const me = await svc.getMe(id);
  res.json({ success: true, data: me });
}

export async function list(req: any, res: any) {
  const users = await svc.listUsers();
  res.json({ success: true, data: users });
}
