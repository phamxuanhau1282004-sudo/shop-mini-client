
// ==========================================
// DANH SÁCH MÃ BIN NGÂN HÀNG PHỔ BIẾN
// ==========================================

const BANK_NAMES: Record<string, string> = {

    "970415": "VietinBank",
  
    "970436": "Vietcombank",
  
    "970418": "BIDV",
  
    "970405": "Agribank",
  
    "970448": "OCB",
  
    "970422": "MB Bank",
  
    "970407": "Techcombank",
  
    "970416": "ACB",
  
    "970432": "VPBank",
  
    "970423": "TPBank",
  
    "970403": "Sacombank",
  
    "970437": "HDBank",
  
    "970441": "VIB",
  
    "970443": "SHB",
  
    "970431": "Eximbank",
  
    "970426": "MSB",
  
    "970424": "Shinhan Bank",
  
    "970425": "ABBANK",
  
    "970428": "Nam A Bank",
  
    "970440": "SeABank",
  
  };
  
  // ==========================================
  // LẤY TÊN NGÂN HÀNG THEO MÃ BIN
  // ==========================================
  
  export function getBankName(
    bin?: string | null
  ): string {
  
    // Kiểm tra mã ngân hàng
    if (!bin) {
      return "Chưa có thông tin ngân hàng";
    }
  
    // Trả tên ngân hàng nếu có trong danh sách
    // Nếu không thì hiển thị mã BIN thực tế
    return Object.hasOwn(BANK_NAMES, bin)
      ? BANK_NAMES[bin]
      : `Ngân hàng BIN ${bin}`;
  
  }
  