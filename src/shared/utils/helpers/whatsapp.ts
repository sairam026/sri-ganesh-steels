import { getMemberLevel, type Member, type SiteSettings } from "@/shared/types/loyalty";

export function openMemberWhatsApp(
  member: Member,
  settings: SiteSettings,
  addedPoints = 0,
  addedBags = 0,
) {
  const remaining = Math.max(0, 200 - member.points);
  const level = getMemberLevel(member.points);
  const roleLabel =
    member.role === "painter"
      ? "🎨 పెయింటర్"
      : member.role === "mason"
        ? "🧱 మేస్త్రి"
        : "🤝 కస్టమర్";

  const statusLine =
    member.points >= 200
      ? "🎉 అభినందనలు! మీరు 200 పాయింట్స్ పూర్తి చేశారు! మా షాప్‌కు వచ్చి మీ ప్రత్యేక మెగా గిఫ్ట్ / ₹500 గిఫ్ట్ వోచర్ అందుకోండి!"
      : `🔥 షాప్ తరపున ప్రత్యేక బహుమతి గెలుచుకోవడానికి మీరు *200 పాయింట్స్* లక్ష్యానికి కేవలం *${remaining} పాయింట్స్* దూరంలో మాత్రమే ఉన్నారు!`;

  const msg =
    `🙏 నమస్కారం *${member.name}* గారు (${roleLabel}),\n` +
    `*${settings.shopName}* (ప్రో|| ${settings.proprietor}) నుండి మీ రివార్డ్ అప్‌డేట్:\n\n` +
    `🆔 మీ ID (ఫోన్): *${member.phone}*\n` +
    (addedBags > 0 ? `🧱 ఈరోజు కొనుగోలు: *${addedBags} బస్తాలు*\n` : "") +
    (addedPoints > 0 ? `📦 ఈరోజు జమ అయినవి: *+${addedPoints} పాయింట్స్*\n` : "") +
    `⭐ మొత్తం రివార్డ్ పాయింట్స్: *${member.points} / 200 Points*\n` +
    `🔖 స్టాంపులు: *${member.stamps} / 10 స్టాంపులు*\n` +
    `🏅 ప్రస్తుత స్థాయి: *${level.labelTe}*\n\n` +
    `${statusLine}\n\n` +
    `📍 ${settings.address}\n` +
    `📞 ${settings.phone}`;

  window.open(
    `https://wa.me/91${member.phone}?text=${encodeURIComponent(msg)}`,
    "_blank",
  );
}
