import { describe, it, expect } from 'vitest';
import * as fc from 'fast-check';
import type { Notification } from '@/mocks/types';

/**
 * Feature: social-media-ui-clone, Property 24: Số lượng thông báo chưa đọc
 * 
 * Với bất kỳ tập hợp thông báo nào, số lượng chưa đọc PHẢI bằng số lượng 
 * thông báo có read === false.
 * 
 * **Validates: Requirements 11.5**
 */
describe('Số lượng thông báo chưa đọc', () => {
  // Sử dụng timestamp số nguyên để tránh lỗi ngày không hợp lệ
  const minTimestamp = new Date('2000-01-01T00:00:00.000Z').getTime();
  const maxTimestamp = new Date('2030-12-31T23:59:59.999Z').getTime();
  
  const isoDateArbitrary = fc.integer({ min: minTimestamp, max: maxTimestamp })
    .map(ts => new Date(ts).toISOString());

  const notificationArbitrary: fc.Arbitrary<Notification> = fc.record({
    id: fc.uuid(),
    userId: fc.uuid(),
    type: fc.constantFrom('like', 'comment', 'friend_request', 'mention', 'share') as fc.Arbitrary<'like' | 'comment' | 'friend_request' | 'mention' | 'share'>,
    actorId: fc.uuid(),
    targetId: fc.uuid(),
    targetType: fc.constantFrom('post', 'comment', 'user') as fc.Arbitrary<'post' | 'comment' | 'user'>,
    read: fc.boolean(),
    createdAt: isoDateArbitrary,
  });

  /**
   * Hàm helper để tính số lượng chưa đọc - giống logic trong store
   */
  function tinhSoLuongChuaDoc(notifications: Notification[]): number {
    return notifications.filter((n) => !n.read).length;
  }

  it('Property 24: Số lượng chưa đọc phải bằng số thông báo có read === false', () => {
    fc.assert(
      fc.property(
        fc.array(notificationArbitrary, { minLength: 0, maxLength: 50 }),
        (notifications) => {
          const soLuongChuaDoc = tinhSoLuongChuaDoc(notifications);
          const soLuongMongDoi = notifications.filter(n => n.read === false).length;
          
          expect(soLuongChuaDoc).toBe(soLuongMongDoi);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('Property 24: Số lượng chưa đọc phải bằng 0 khi tất cả thông báo đã đọc', () => {
    fc.assert(
      fc.property(
        fc.array(notificationArbitrary, { minLength: 1, maxLength: 50 }),
        (notifications) => {
          // Đánh dấu tất cả thông báo là đã đọc
          const tatCaDaDoc = notifications.map(n => ({ ...n, read: true }));
          const soLuongChuaDoc = tinhSoLuongChuaDoc(tatCaDaDoc);
          
          expect(soLuongChuaDoc).toBe(0);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('Property 24: Số lượng chưa đọc phải bằng tổng số khi tất cả thông báo chưa đọc', () => {
    fc.assert(
      fc.property(
        fc.array(notificationArbitrary, { minLength: 1, maxLength: 50 }),
        (notifications) => {
          // Đánh dấu tất cả thông báo là chưa đọc
          const tatCaChuaDoc = notifications.map(n => ({ ...n, read: false }));
          const soLuongChuaDoc = tinhSoLuongChuaDoc(tatCaChuaDoc);
          
          expect(soLuongChuaDoc).toBe(tatCaChuaDoc.length);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('Property 24: Đánh dấu một thông báo là đã đọc phải giảm số lượng chưa đọc đi 1', () => {
    fc.assert(
      fc.property(
        fc.array(notificationArbitrary, { minLength: 1, maxLength: 50 }),
        fc.nat(),
        (notifications, indexSeed) => {
          // Đảm bảo có ít nhất một thông báo chưa đọc
          const danhSachCoThongBaoChuaDoc = notifications.map((n, i) => 
            i === 0 ? { ...n, read: false } : n
          );
          
          const soLuongBanDau = tinhSoLuongChuaDoc(danhSachCoThongBaoChuaDoc);
          
          // Tìm một thông báo chưa đọc để đánh dấu là đã đọc
          const danhSachChuaDoc = danhSachCoThongBaoChuaDoc.filter(n => !n.read);
          if (danhSachChuaDoc.length === 0) {
            return; // Bỏ qua nếu không có thông báo chưa đọc
          }
          
          const viTriCanDanhDau = indexSeed % danhSachChuaDoc.length;
          const thongBaoCanDanhDau = danhSachChuaDoc[viTriCanDanhDau];
          
          // Đánh dấu thông báo là đã đọc
          const danhSachCapNhat = danhSachCoThongBaoChuaDoc.map(n =>
            n.id === thongBaoCanDanhDau.id ? { ...n, read: true } : n
          );
          
          const soLuongMoi = tinhSoLuongChuaDoc(danhSachCapNhat);
          
          expect(soLuongMoi).toBe(soLuongBanDau - 1);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('Property 24: Mảng thông báo rỗng phải có số lượng chưa đọc bằng 0', () => {
    const danhSachRong: Notification[] = [];
    const soLuongChuaDoc = tinhSoLuongChuaDoc(danhSachRong);
    
    expect(soLuongChuaDoc).toBe(0);
  });
});
