export const CONTACT_INFO = {
  email: "ovicse35@outlook.co",
  phone: "01964050150",
  whatsapp: "01812880953",
  address: "Dhaka, Bangladesh",
} as const;

export const CONTACT_LINKS = {
  email: `mailto:${CONTACT_INFO.email}`,
  phone: `tel:${CONTACT_INFO.phone}`,
  // Number-based WhatsApp link using the Bangladesh country code (+880).
  whatsapp: "https://wa.me/8801812880953",
} as const;
