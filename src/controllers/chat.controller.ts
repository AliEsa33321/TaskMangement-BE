import * as svc from "./chat.service";

export async function listThreads(req: any, res: any) {
  const threads = await svc.listThreads(req.user.id);
  res.json({ success: true, data: threads });
}
