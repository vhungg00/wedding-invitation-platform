import { GuestItem } from "@/app/admin/types";

export const getInvitationMessage = (
  guest: GuestItem,
  origin: string,
  customBrideName?: string
) => {
  const isNhaGai = guest.side === "nha-gai";
  const path = isNhaGai ? "/nha-gai" : "";
  const guestUrl = `${origin}${path}?g=${guest.slug || encodeURIComponent(guest.name)}`;
  const weddingDate = isNhaGai
    ? "09h00 Chủ Nhật, ngày 03.01.2027 (tức 26/11 ÂL)"
    : "15h00 Chủ Nhật, ngày 03.01.2027 (Tiệc mừng / Giờ ăn cỗ: 15h00 Thứ Bảy, ngày 02.01.2027 - tức 25/11 ÂL)";
  const eventName = isNhaGai ? "Lễ Vu Quy" : "Lễ Thành Hôn";
  const brideName = customBrideName || "Kim Oanh";

  return `Thân gửi ${guest.name},

Hôn lễ của Trọng Phú & ${brideName} (${eventName}) sẽ chính thức diễn ra vào ${weddingDate}.

Sự hiện diện của ${guest.name} là niềm vinh hạnh to lớn và trọn vẹn nhất cho ngày vui của hai đứa và gia đình chúng mình.

Chúng mình trân trọng gửi thiệp mời trực tiếp tới ${guest.name} tại đường dẫn dưới đây:
👉 ${guestUrl}

Rất mong được đón tiếp ${guest.name} cùng chung vui!
Thân ái,
Trọng Phú & ${brideName} ❤️`;
};

export const sendZaloOneClick = async (
  guest: GuestItem,
  onSentUpdated?: (guestId: string) => void,
  customBrideName?: string
) => {
  const origin = typeof window !== "undefined" ? window.location.origin : "";
  const message = getInvitationMessage(guest, origin, customBrideName);

  // 1. Copy message to clipboard
  try {
    await navigator.clipboard.writeText(message);
  } catch (err) {
    console.error("Failed to copy to clipboard:", err);
  }

  // 2. Mark isSent = true in database
  try {
    await fetch("/api/guests", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: guest.id, isSent: true }),
    });
    if (onSentUpdated) {
      onSentUpdated(guest.id);
    }
  } catch (err) {
    console.error("Failed to update isSent in DB:", err);
  }

  // 3. Open Zalo chat if phone exists
  const cleanPhone = guest.phone ? guest.phone.replace(/\D/g, "") : "";
  if (cleanPhone) {
    window.open(`https://zalo.me/${cleanPhone}`, "_blank", "noopener,noreferrer");
    return { success: true, hasPhone: true, phone: cleanPhone };
  } else {
    return { success: true, hasPhone: false, message };
  }
};
