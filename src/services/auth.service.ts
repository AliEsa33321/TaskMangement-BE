import { signAccessToken, signRefreshToken } from "../utils/jwt";
import crypto from "crypto";
import { prisma } from "../config/prisma";
import { add } from "date-fns";
import bcrypt from "bcryptjs";
import { sendOtpEmail } from "../lib/send-otp-email";

export async function register(data: {
  name: string;
  email: string;
  password: string;
  phone?: string;
}) {
  const hash = await bcrypt.hash(data.password, 10);
  const user = await prisma.user.create({
    data: {
      name: data.name,
      email: data.email,
      passwordHash: hash,
      roles: ["user"],
    },
  });
  return user;
}

const maskEmail = (email: string) => {
  const [name, domain] = email.split("@");
  const m =
    name.length <= 2
      ? name[0] + "*"
      : name[0] + "*".repeat(name.length - 2) + name.at(-1);
  return `${m}@${domain}`;
};

export async function login(
  email: string,
  password: string,
  ua?: string,
  ip?: string
) {
  const user = await prisma.user.findFirst({
    where: { OR: [{ email: email }, { username: email }] },
  });
  if (!user) throw new Error("Invalid credentdsdsdsdsals"); 

  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) throw new Error("Invalid credentials");

  const otpCode = Math.floor(100000 + Math.random() * 900000).toString();
  const codeHash = crypto.createHash("sha256").update(otpCode).digest("hex");
  const expiresAt = add(new Date(), { minutes: 500 });

  await prisma.otpCode.upsert({
    where: { userId: user.id }, 
    create: { userId: user.id, codeHash, expiresAt, attempts: 0, ua, ip },
    update: { codeHash, expiresAt, attempts: 0, ua, ip },
  });

  await sendOtpEmail(user.email, otpCode);

  return { needOtp: true, username: user.email, masked: maskEmail(user.email) };
}

export async function verifyOtp(
  username: string,
  otp: string,
  ua?: string,
  ip?: string
) {
  const user = await prisma.user.findFirst({
    where: { OR: [{ email: username }, { username }] },
  });
  if (!user) throw new Error("NOT_FOUND");
  const record = await prisma.otpCode.findUnique({
    where: { userId: user.id },
  });
  console.log(record);
  if (!record || record.expiresAt < new Date()) throw new Error("OTP_EXPIRED");
  const candidate = crypto
    .createHash("sha256")
    .update(String(otp))
    .digest("hex");

  if (candidate !== record.codeHash) throw new Error("OTP_INVALID");

  const rawStored = String(record.codeHash); 
  const candNorm = candidate.trim().toLowerCase();
  const storedNorm = rawStored.trim().toLowerCase();

  console.log("cand len:", candNorm.length, "stored len:", storedNorm.length);
  console.log("cand json:", JSON.stringify(candNorm));
  console.log("stored json:", JSON.stringify(storedNorm));

  for (let i = 0; i < storedNorm.length; i++) {
    if (storedNorm[i] !== candNorm[i]) {
      console.log(
        "diff at",
        i,
        storedNorm.charCodeAt(i),
        candNorm.charCodeAt(i)
      );
      break;
    }
  }

  const accessToken = signAccessToken({ sub: user.id, roles: user.roles });
  const refreshToken = signRefreshToken({ sub: user.id });
  const session = await prisma.session.create({
    data: {
      userId: user.id,
      refreshToken,
      userAgent: ua,
      ip,
      expiresAt: add(new Date(), { days: 30 }),
    },
  });
  return { accessToken, refreshToken, sessionId: session.id, user };
}
