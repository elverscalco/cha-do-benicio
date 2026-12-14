export type Voucher = { token: string; nome: string };
export type CheckinResult = { status: 'validado' | 'utilizado' | 'invalido'; checkedInAt?: string };
export function createVoucherToken(): string {
  return Array.from(crypto.getRandomValues(new Uint8Array(32)), b => b.toString(16).padStart(2, '0')).join('');
}
export function isVoucherToken(token: string): boolean {
  return /^[a-f0-9]{64}$/.test(token);
}
export async function validateVoucher(token: string, accessToken: string): Promise<CheckinResult> {
  if (!isVoucherToken(token)) return { status: 'invalido' };
  const response = await fetch('/api/checkin', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + accessToken },
    body: JSON.stringify({ token }),
    cache: 'no-store',
  });
  if (!response.ok) throw new Error('Não foi possível validar o ingresso.');
  return response.json();
}
