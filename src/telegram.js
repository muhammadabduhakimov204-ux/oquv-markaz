/** Yangi ariza haqida egasiga Telegram xabari. O'zgaruvchilar kiritilmagan bo'lsa, hech narsa qilmaydi. */
export async function notifyLead(lead) {
  const { TELEGRAM_BOT_TOKEN: token, TELEGRAM_CHAT_ID: chat } = process.env;
  if (!token || !chat) return;
  const lines = ['Yangi ariza', `Ism: ${lead.name}`, `Telefon: ${lead.phone}`,
    lead.age && `Yosh: ${lead.age}`, lead.course && `Kurs: ${lead.course}`, lead.level && `Test: ${lead.level}`, lead.message && `Savol: ${lead.message}`];
  try {
    const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: AbortSignal.timeout(10000),
      body: JSON.stringify({ chat_id: chat, text: lines.filter(Boolean).join('\n') }),
    });
    if (!res.ok) console.error('telegram:', res.status);
  } catch (e) { console.error('telegram:', e.name); } // e.message ichida token bo'lishi mumkin
}
