// ส่วนปุ่ม Actions และ Modal Components สำหรับ Bills.tsx
// 
// ส่วนปุ่มแก้ไขที่จะแทรกใน Bills.tsx:

{/* Actions สำหรับแต่ละ bill row */}
<div className="flex justify-center gap-2">
  {bill.status === 'UNPAID' && (
    <>
      <Button
        size="sm"
        className="gap-1"
        onClick={() => handleAction('paid', bill.id)}
      >
        <DollarSign className="w-3 h-3" />
        ชำระ
      </Button>
      <Button
        size="sm"
        variant="destructive"
        className="gap-1"
        onClick={() => handleAction('void', bill.id)}
      >
        <Trash2 className="w-3 h-3" />
        ยกเลิก
      </Button>
    </>
  )}
  
  {bill.status === 'PAID' && (
    <Button
      size="sm"
      variant="outline"
      className="gap-1"
      onClick={() => handleAction('refund', bill.id)}
    >
      <RefreshCw className="w-3 h-3" />
      คืนเงิน
    </Button>
  )}
  
  {/* ปุ่มดูรายละเอียด */}
  <Button
    size="sm"
    variant="outline"
    className="gap-1"
    onClick={() => handleViewBill(bill)}
  >
    <Eye className="w-3 h-3" />
    ดู
  </Button>
  
  {/* ปุ่มแก้ไข - สำหรับทุกสถานะ */}
  <Button
    size="sm"
    variant="outline"
    className="gap-1"
    onClick={() => handleEditBill(bill)}
  >
    <Edit className="w-3 h-3" />
    แก้ไข
  </Button>
  
  {/* ปุ่มพิมพ์ - เฉพาะ PAID และ REFUND */}
  {['PAID', 'REFUND'].includes(bill.status) && (
    <Button
      size="sm"
      variant="outline"
      className="gap-1"
      onClick={() => handlePrintReceipt(bill)}
    >
      <Printer className="w-3 h-3" />
      พิมพ์
    </Button>
  )}
</div>

// Modal Components ที่จะวางที่ท้าย return statement ของ Bills.tsx:

{/* Bill Detail Modal */}
<BillDetailModal
  bill={selectedBill}
  isOpen={showBillDetail}
  onClose={() => {
    setShowBillDetail(false);
    setSelectedBill(null);
  }}
  onEdit={(bill) => {
    setShowBillDetail(false);
    handleEditBill(bill);
  }}
  onPrint={handlePrintReceipt}
/>

{/* Bill Edit Modal */}
<BillEditModal
  bill={editingBill}
  isOpen={showBillEdit}
  onClose={() => {
    setShowBillEdit(false);
    setEditingBill(null);
  }}
  onSave={handleSaveBillEdit}
/>

{/* Confirmation Dialog */}
<AlertDialog open={showConfirmDialog} onOpenChange={setShowConfirmDialog}>
  <AlertDialogContent>
    <AlertDialogHeader>
      <AlertDialogTitle>ยืนยันการดำเนินการ</AlertDialogTitle>
      <AlertDialogDescription>
        {confirmAction && (
          <>
            {confirmAction.type === 'paid' && `คุณต้องการชำระบิล ${confirmAction.billId} จำนวน ฿${confirmAction.amount?.toFixed(2)} หรือไม่?`}
            {confirmAction.type === 'void' && `คุณต้องการยกเลิกบิล ${confirmAction.billId} หรือไม่?`}
            {confirmAction.type === 'refund' && `คุณต้องการคืนเงินบิล ${confirmAction.billId} หรือไม่?`}
          </>
        )}
      </AlertDialogDescription>
    </AlertDialogHeader>
    <AlertDialogFooter>
      <AlertDialogCancel disabled={loading}>ยกเลิก</AlertDialogCancel>
      <AlertDialogAction 
        onClick={confirmActionHandler}
        disabled={loading}
        className="bg-red-900 hover:bg-red-800"
      >
        {loading ? 'กำลังดำเนินการ...' : 'ยืนยัน'}
      </AlertDialogAction>
    </AlertDialogFooter>
  </AlertDialogContent>
</AlertDialog>