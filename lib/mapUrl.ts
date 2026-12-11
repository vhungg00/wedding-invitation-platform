/**
 * Chuyển đổi mọi dạng link Google Maps (link share trình duyệt, link /place/..., link tọa độ, hoặc link embed)
 * thành URL nhúng <iframe> hợp lệ (không bị Google chặn X-Frame-Options) và URL chỉ đường chính xác theo ghim.
 */

function extractLatLng(rawUrl: string): { lat: string; lng: string } | null {
  // Ưu tiên tọa độ ghim chính xác !3d<lat>!4d<lng> trong link Google Maps Place
  const pinMatch = rawUrl.match(/!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/);
  if (pinMatch) {
    return { lat: pinMatch[1], lng: pinMatch[2] };
  }

  // Fallback tọa độ trung tâm khung nhìn /@<lat>,<lng>
  const atMatch = rawUrl.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/);
  if (atMatch) {
    return { lat: atMatch[1], lng: atMatch[2] };
  }

  // Fallback query ?q=lat,lng hoặc ll=lat,lng
  const queryCoordMatch = rawUrl.match(/[?&](?:q|ll|destination)=(-?\d+\.\d+),(-?\d+\.\d+)/);
  if (queryCoordMatch) {
    return { lat: queryCoordMatch[1], lng: queryCoordMatch[2] };
  }

  return null;
}

export function toEmbedMapUrl(rawUrl?: string, fallbackAddress?: string): string {
  const trimmed = (rawUrl || "").trim();

  if (trimmed) {
    // Đã là link embed chuẩn
    if (trimmed.includes("/maps/embed") || trimmed.includes("output=embed")) {
      return trimmed;
    }

    // Trích xuất tọa độ ghim chính xác từ link Google Maps bình thường
    const coords = extractLatLng(trimmed);
    if (coords) {
      return `https://maps.google.com/maps?q=${coords.lat},${coords.lng}&hl=vi&z=17&output=embed`;
    }

    // Trích xuất tên địa điểm từ /maps/place/<name>
    const placeMatch = trimmed.match(/\/maps\/place\/([^/@?]+)/);
    if (placeMatch?.[1]) {
      const decodedPlace = decodeURIComponent(placeMatch[1].replace(/\+/g, " "));
      return `https://maps.google.com/maps?q=${encodeURIComponent(decodedPlace)}&hl=vi&z=16&output=embed`;
    }
  }

  if (fallbackAddress?.trim()) {
    return `https://maps.google.com/maps?q=${encodeURIComponent(fallbackAddress.trim())}&hl=vi&z=16&output=embed`;
  }

  return "";
}

export function toDirectionMapUrl(rawUrl?: string, fallbackAddress?: string): string {
  const trimmed = (rawUrl || "").trim();

  if (trimmed) {
    const coords = extractLatLng(trimmed);
    if (coords) {
      return `https://www.google.com/maps/dir/?api=1&destination=${coords.lat},${coords.lng}`;
    }

    if (
      (trimmed.startsWith("https://www.google.com/maps") ||
        trimmed.startsWith("https://maps.app.goo.gl") ||
        trimmed.startsWith("https://goo.gl/maps")) &&
      !trimmed.includes("output=embed") &&
      !trimmed.includes("/maps/embed")
    ) {
      return trimmed;
    }
  }

  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
    (fallbackAddress || "").trim()
  )}`;
}
