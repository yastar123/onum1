// Curated service catalog (from SMSBower docs) with friendly metadata.
export interface ServiceMeta {
  code: string;
  name: string;
  category: string;
  popular?: boolean;
  // approximate starting price in IDR (used as fallback when provider price not yet cached)
  startingPriceIdr?: number;
}

export const SERVICES: ServiceMeta[] = [
  { code: "tg", name: "Telegram", category: "messaging", popular: true, startingPriceIdr: 4500 },
  { code: "wa", name: "WhatsApp", category: "messaging", popular: true, startingPriceIdr: 6500 },
  { code: "go", name: "Google / Gmail / YouTube", category: "tech", popular: true, startingPriceIdr: 7500 },
  { code: "fb", name: "Facebook", category: "social", popular: true, startingPriceIdr: 6500 },
  { code: "ig", name: "Instagram", category: "social", popular: true, startingPriceIdr: 7500 },
  { code: "tw", name: "Twitter / X", category: "social", popular: true, startingPriceIdr: 9500 },
  { code: "lf", name: "TikTok", category: "social", popular: true, startingPriceIdr: 6500 },
  { code: "dr", name: "OpenAI (ChatGPT)", category: "ai", popular: true, startingPriceIdr: 12500 },
  { code: "ds", name: "Discord", category: "messaging", popular: true, startingPriceIdr: 5500 },
  { code: "vi", name: "Viber", category: "messaging", startingPriceIdr: 4500 },
  { code: "me", name: "LINE", category: "messaging", popular: true, startingPriceIdr: 6500 },
  { code: "wb", name: "WeChat", category: "messaging", startingPriceIdr: 8500 },
  { code: "im", name: "IMO Messenger", category: "messaging", startingPriceIdr: 4500 },
  { code: "kt", name: "KakaoTalk", category: "messaging", startingPriceIdr: 7500 },
  { code: "mc", name: "MiChat", category: "messaging", startingPriceIdr: 4500 },
  { code: "bl", name: "Bigo Live", category: "social", startingPriceIdr: 7500 },
  { code: "fu", name: "Snapchat", category: "social", startingPriceIdr: 8500 },
  { code: "tn", name: "LinkedIn", category: "social", startingPriceIdr: 9500 },
  { code: "rc", name: "Skype", category: "messaging", startingPriceIdr: 6500 },
  { code: "wx", name: "Apple", category: "tech", startingPriceIdr: 12500 },
  { code: "mm", name: "Microsoft", category: "tech", startingPriceIdr: 8500 },
  { code: "mb", name: "Yahoo", category: "tech", startingPriceIdr: 6500 },
  { code: "am", name: "Amazon", category: "shopping", startingPriceIdr: 8500 },
  { code: "ka", name: "Shopee", category: "shopping", popular: true, startingPriceIdr: 5500 },
  { code: "xd", name: "Tokopedia", category: "shopping", startingPriceIdr: 5500 },
  { code: "dl", name: "Lazada", category: "shopping", startingPriceIdr: 5500 },
  { code: "ub", name: "Uber", category: "travel", startingPriceIdr: 7500 },
  { code: "tx", name: "Bolt", category: "travel", startingPriceIdr: 6500 },
  { code: "ni", name: "Gojek", category: "travel", popular: true, startingPriceIdr: 5500 },
  { code: "fr", name: "DANA", category: "finance", startingPriceIdr: 8500 },
  { code: "xh", name: "OVO", category: "finance", startingPriceIdr: 8500 },
  { code: "ts", name: "PayPal", category: "finance", startingPriceIdr: 12500 },
  { code: "ij", name: "Revolut", category: "finance", startingPriceIdr: 14500 },
  { code: "alj", name: "Spotify", category: "media", startingPriceIdr: 7500 },
  { code: "hb", name: "Twitch", category: "media", startingPriceIdr: 6500 },
  { code: "nf", name: "Netflix", category: "media", startingPriceIdr: 8500 },
  { code: "mt", name: "Steam", category: "gaming", startingPriceIdr: 9500 },
  { code: "bz", name: "Blizzard", category: "gaming", startingPriceIdr: 12500 },
  { code: "uk", name: "AirBnb", category: "travel", startingPriceIdr: 9500 },
  { code: "tl", name: "Truecaller", category: "tech", startingPriceIdr: 6500 },
  { code: "mj", name: "Zalo", category: "messaging", startingPriceIdr: 5500 },
  { code: "bw", name: "Signal", category: "messaging", startingPriceIdr: 5500 },
  { code: "gf", name: "Google Voice", category: "tech", startingPriceIdr: 9500 },
  { code: "yy", name: "Venmo", category: "finance", startingPriceIdr: 9500 },
  { code: "it", name: "CashApp", category: "finance", startingPriceIdr: 9500 },
  { code: "cn", name: "Fiverr", category: "work", startingPriceIdr: 7500 },
];

export interface CountryMeta {
  code: string;
  name: string;
  flag: string;
}

export const COUNTRIES: CountryMeta[] = [
  { code: "0", name: "Russia", flag: "RU" },
  { code: "1", name: "Ukraine", flag: "UA" },
  { code: "2", name: "Kazakhstan", flag: "KZ" },
  { code: "6", name: "Indonesia", flag: "ID" },
  { code: "7", name: "Malaysia", flag: "MY" },
  { code: "10", name: "Vietnam", flag: "VN" },
  { code: "16", name: "United Kingdom", flag: "GB" },
  { code: "19", name: "Nigeria", flag: "NG" },
  { code: "22", name: "India", flag: "IN" },
  { code: "31", name: "South Africa", flag: "ZA" },
  { code: "37", name: "Macedonia", flag: "MK" },
  { code: "39", name: "Argentina", flag: "AR" },
  { code: "40", name: "Belarus", flag: "BY" },
  { code: "41", name: "Latvia", flag: "LV" },
  { code: "43", name: "Germany", flag: "DE" },
  { code: "44", name: "Lithuania", flag: "LT" },
  { code: "45", name: "Estonia", flag: "EE" },
  { code: "48", name: "Brazil", flag: "BR" },
  { code: "49", name: "Bangladesh", flag: "BD" },
  { code: "51", name: "Spain", flag: "ES" },
  { code: "52", name: "Mexico", flag: "MX" },
  { code: "54", name: "Colombia", flag: "CO" },
  { code: "55", name: "Egypt", flag: "EG" },
  { code: "56", name: "Saudi Arabia", flag: "SA" },
  { code: "59", name: "Iraq", flag: "IQ" },
  { code: "60", name: "Iran", flag: "IR" },
  { code: "61", name: "Afghanistan", flag: "AF" },
  { code: "62", name: "Sri Lanka", flag: "LK" },
  { code: "63", name: "Kenya", flag: "KE" },
  { code: "64", name: "Tanzania", flag: "TZ" },
  { code: "66", name: "Morocco", flag: "MA" },
  { code: "72", name: "Thailand", flag: "TH" },
  { code: "73", name: "Pakistan", flag: "PK" },
  { code: "74", name: "Philippines", flag: "PH" },
  { code: "78", name: "France", flag: "FR" },
  { code: "117", name: "Portugal", flag: "PT" },
  { code: "127", name: "Singapore", flag: "SG" },
  { code: "151", name: "Peru", flag: "PE" },
  { code: "187", name: "United States", flag: "US" },
  { code: "196", name: "Hong Kong", flag: "HK" },
];

export const TOPUP_METHODS = [
  {
    id: "qris",
    name: "QRIS",
    type: "QRIS",
    instructions:
      "Scan QR code di aplikasi e-wallet (GoPay, OVO, DANA, ShopeePay, LinkAja). Setelah pembayaran berhasil, upload screenshot bukti transfer.",
    accountInfo: "ONum Indonesia — QRIS dinamis akan dikirim setelah Anda submit form.",
  },
  {
    id: "bank",
    name: "Transfer Bank",
    type: "BANK",
    instructions:
      "Transfer ke rekening BCA / Mandiri / BRI. Sertakan kode unik 3 digit terakhir di nominal transfer untuk mempercepat verifikasi.",
    accountInfo:
      "BCA 0651234567 a/n PT ONum Digital • Mandiri 1280010101010 a/n PT ONum Digital",
  },
  {
    id: "crypto",
    name: "Crypto Wallet (USDT TRC20)",
    type: "CRYPTO",
    instructions:
      "Kirim USDT melalui jaringan TRON (TRC20). Konfirmasi otomatis setelah 1 konfirmasi blockchain.",
    accountInfo: "TRC20: TXkrCsFhEwYrYJ8HgU9b2c1KqPq6Yx8HJB",
  },
];
