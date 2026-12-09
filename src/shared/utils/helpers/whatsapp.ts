import { getMemberLevel, type Member, type SiteSettings } from "@/shared/types/loyalty";

export function openMemberWhatsApp(
  member: Member,
  settings: SiteSettings,
  addedPoints = 0,
  addedBags = 0,
) {
  const level = getMemberLevel(member.points);
  const roleLabel =
    member.role === "painter"
      ? "🎨 పెయింటర్"
      : member.role === "mason"
        ? "🧱 మేస్త్రి"
        : "🤝 కస్టమర్";

  const remainingBags = Math.max(0, 500 - member.cycleBags);
  const statusLine =
    member.cycleBags >= 500
      ? "🎉 అభినందనలు! మీరు 500 సిమెంట్ బస్తాల లక్ష్యాన్ని పూర్తి చేశారు! మా షాప్‌కు వచ్చి మీ ప్రత్యేక బహుమతి అందుకోండి!"
      : `🔥 ప్రత్యేక బహుమతి గెలుచుకోవడానికి మీరు 500 బస్తాల లక్ష్యానికి ఇంకా *${remainingBags} బస్తాల* దూరంలో మాత్రమే ఉన్నారు!`;

  const msg =
    `🙏 నమస్కారం *${member.name}* గారు (${roleLabel}),\n` +
    `*${settings.shopName}* (ప్రో|| ${settings.proprietor}) నుండి మీ రివార్డ్ అప్‌డేట్:\n\n` +
    `🆔 మీ ID (ఫోన్): *${member.phone}*\n` +
    (addedBags > 0 ? `🧱 ఈరోజు కొనుగోలు: *${addedBags} బస్తాలు*\n` : "") +
    (addedPoints > 0 ? `📦 ఈరోజు జమ అయినవి: *+${addedPoints} పాయింట్స్*\n` : "") +
    `📊 ప్రస్తుత సైకిల్ బస్తాలు: *${member.cycleBags} / 500 Bags*\n` +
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
