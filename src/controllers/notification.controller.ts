import * as svc from "./notification.service";

export async function list(req: any, res: any) {
  const userId = req.user.id as string;
  const items = await svc.list(userId);
  res.json({ success: true, data: items });
}

export async function markRead(req: any, res: any) {
  const { id } = req.params;
  const updated = await svc.markRead(id);
  res.json({ success: true, data: updated });
}
