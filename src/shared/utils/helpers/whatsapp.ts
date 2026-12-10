import { getMemberLevel, type Member, type SiteSettings } from "@/shared/types/loyalty";

const WEBSITE_URL = "https://sri-ganesh-steels.web.app";

export function openMemberWhatsApp(
  member: Member,
  settings: SiteSettings,
  addedPoints = 0,
  addedBags = 0,
) {
  const footer =
    `📍 ${settings.address}\n` +
    `📞 ${settings.phone}\n` +
    `🌐 ${WEBSITE_URL}`;

  let msg = "";

  if (member.role === "mason") {
    // Existing Mason (మేస్త్రి) template + website link
    const level = getMemberLevel(member.points);
    const remainingBags = Math.max(0, 500 - member.cycleBags);
    const statusLine =
      member.cycleBags >= 500
        ? "🎉 అభినందనలు! మీరు 500 సిమెంట్ బస్తాల లక్ష్యాన్ని పూర్తి చేశారు! మా షాప్‌కు వచ్చి మీ ప్రత్యేక బహుమతి అందుకోండి!"
        : `🔥 ప్రత్యేక బహుమతి గెలుచుకోవడానికి మీరు 500 బస్తాల లక్ష్యానికి ఇంకా *${remainingBags} బస్తాల* దూరంలో మాత్రమే ఉన్నారు!`;

    msg =
      `🙏 నమస్కారం *${member.name}* గారు (🧱 మేస్త్రి),\n` +
      `*${settings.shopName}* (ప్రో|| ${settings.proprietor}) నుండి మీ రివార్డ్ అప్‌డేట్:\n\n` +
      `🆔 మీ ID (ఫోన్): *${member.phone}*\n` +
      (addedBags > 0 ? `🧱 ఈరోజు కొనుగోలు: *${addedBags} బస్తాలు*\n` : "") +
      (addedPoints > 0 ? `📦 ఈరోజు జమ అయినవి: *+${addedPoints} పాయింట్స్*\n` : "") +
      `📊 ప్రస్తుత సైకిల్ బస్తాలు: *${member.cycleBags} / 500 Bags*\n` +
      `🔖 స్టాంపులు: *${member.stamps} / 10 స్టాంపులు*\n` +
      `🏅 ప్రస్తుత స్థాయి: *${level.labelTe}*\n\n` +
      `${statusLine}\n\n` +
      footer;
  } else if (member.role === "painter") {
    // Painter (పెయింటర్) 8% commission + thanks + website link
    const pendingComm = Math.max(0, member.totalCommission - member.commissionPaid);
    msg =
      `🙏 నమస్కారం *${member.name}* గారు (🎨 పెయింటర్),\n` +
      `*${settings.shopName}* (ప్రో|| ${settings.proprietor}) వద్ద షాపింగ్ చేసినందుకు ధన్యవాదాలు!\n\n` +
      `🆔 మీ ID (ఫోన్): *${member.phone}*\n` +
      `🎨 మొత్తం 8% కమిషన్: *₹${member.totalCommission.toLocaleString("en-IN")}*\n` +
      `💰 బాకీ ఉన్న కమిషన్: *₹${pendingComm.toLocaleString("en-IN")}*\n` +
      (addedBags > 0 ? `🧱 ఈరోజు సిమెంట్ బస్తాలు: *${addedBags}*\n` : "") +
      `\nమరోసారి షాప్‌కు విచ్చేయగలరని కోరుకుంటున్నాము!\n\n` +
      footer;
  } else {
    // Customer (కస్టమర్) "Thanks for shopping with us" template + website link
    msg =
      `🙏 నమస్కారం *${member.name}* గారు,\n` +
      `*${settings.shopName}* (ప్రో|| ${settings.proprietor}) వద్ద షాపింగ్ చేసినందుకు ధన్యవాదాలు! (Thank you for shopping with us!)\n\n` +
      `🆔 మీ ID (ఫోన్): *${member.phone}*\n` +
      (addedBags > 0 ? `🧱 ఈరోజు కొనుగోలు: *${addedBags} బస్తాలు*\n` : "") +
      `🛒 మొత్తం కొనుగోలు: *₹${member.totalAmount.toLocaleString("en-IN")}*\n\n` +
      `మీ నిర్మాణ అవసరాల కోసం మళ్ళీ విచ్చేయండి. మా వెబ్‌సైట్‌లో మీ ఖాతా & ప్రొడక్ట్స్ చూడవచ్చు:\n\n` +
      footer;
  }

  window.open(
    `https://wa.me/91${member.phone}?text=${encodeURIComponent(msg)}`,
    "_blank",
  );
}
