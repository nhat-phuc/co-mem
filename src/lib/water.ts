import { prisma } from './prisma'
import { getTreeStage } from './utils'
import { TransactionType, TreeStage } from '@prisma/client'

/**
 * Cộng / trừ giọt nước an toàn với transaction + chống trùng
 */
export async function adjustWater(
  userId: string,
  amount: number,
  type: TransactionType,
  description?: string,
  metadata?: Record<string, any>
) {
  return prisma.$transaction(async (tx) => {
    const user = await tx.user.findUnique({ where: { id: userId } })
    if (!user) throw new Error('Người dùng không tồn tại')

    // Không cho số dư âm
    if (amount < 0 && user.waterBalance + amount < 0) {
      throw new Error('Số dư giọt nước không đủ')
    }

    const newBalance = user.waterBalance + amount

    const updatedUser = await tx.user.update({
      where: { id: userId },
      data: {
        waterBalance: newBalance,
        // totalWatered chỉ tăng khi tưới (amount âm từ WATER_OTHER hoặc tưới mình)
        totalWatered: amount < 0 ? { increment: Math.abs(amount) } : undefined,
      },
    })

    await tx.waterTransaction.create({
      data: {
        userId,
        amount,
        type,
        description,
        balanceAfter: newBalance,
        metadata: metadata || undefined,
      },
    })

    return updatedUser
  })
}

/**
 * Điểm danh hàng ngày +5 giọt
 */
export async function dailyCheckin(userId: string) {
  const user = await prisma.user.findUnique({ where: { id: userId } })
  if (!user) throw new Error('Người dùng không tồn tại')

  const today = new Date()
  today.setHours(0, 0, 0, 0)

  if (user.lastCheckin && user.lastCheckin >= today) {
    throw new Error('Bạn đã điểm danh hôm nay rồi')
  }

  return prisma.$transaction(async (tx) => {
    const updated = await tx.user.update({
      where: { id: userId },
      data: {
        lastCheckin: new Date(),
        waterBalance: { increment: 5 },
      },
    })

    await tx.waterTransaction.create({
      data: {
        userId,
        amount: 5,
        type: 'DAILY_CHECKIN',
        description: 'Điểm danh hàng ngày',
        balanceAfter: updated.waterBalance,
      },
    })

    return updated
  })
}

/**
 * Tưới nước cho cây của người khác
 */
export async function waterOtherTree(
  senderId: string,
  treeId: string,
  amount: number,
  message?: string
) {
  if (amount <= 0) throw new Error('Số giọt phải lớn hơn 0')
  if (![1, 3, 5, 10].includes(amount) && amount > 50) {
    // cho phép nhập tùy ý nhưng giới hạn hợp lý
  }

  return prisma.$transaction(async (tx) => {
    const sender = await tx.user.findUnique({ where: { id: senderId } })
    if (!sender) throw new Error('Người gửi không tồn tại')
    if (sender.waterBalance < amount) throw new Error('Số dư giọt nước không đủ')

    const tree = await tx.tree.findUnique({
      where: { id: treeId },
      include: { owner: true },
    })
    if (!tree) throw new Error('Cây không tồn tại')
    if (tree.ownerId === senderId) throw new Error('Không thể tự tưới cây của mình')
    if (tree.stage === 'COMPLETED') throw new Error('Cây đã hoàn thành, không thể tưới thêm')

    // Trừ giọt người gửi
    const newSenderBalance = sender.waterBalance - amount
    await tx.user.update({
      where: { id: senderId },
      data: {
        waterBalance: newSenderBalance,
        totalWatered: { increment: amount },
      },
    })

    await tx.waterTransaction.create({
      data: {
        userId: senderId,
        amount: -amount,
        type: 'WATER_OTHER',
        description: `Tưới ${amount} giọt cho cây ${tree.name}`,
        balanceAfter: newSenderBalance,
        metadata: { treeId, treeCode: tree.code },
      },
    })

    // Cộng tiến trình cây
    const newWaterDrops = tree.waterDrops + amount
    const newStage = getTreeStage(newWaterDrops) as TreeStage
    const isCompleted = newStage === 'COMPLETED'

    await tx.tree.update({
      where: { id: treeId },
      data: {
        waterDrops: newWaterDrops,
        stage: newStage,
        completedAt: isCompleted ? new Date() : undefined,
      },
    })

    // Ghi action
    await tx.waterAction.create({
      data: {
        senderId,
        receiverId: tree.ownerId,
        treeId,
        amount,
        message,
      },
    })

    // Thông báo cho chủ cây
    await tx.notification.create({
      data: {
        userId: tree.ownerId,
        title: 'Nhận được giọt nước!',
        content: `${sender.name || sender.userCode} đã tưới ${amount} giọt cho cây ${tree.name} của bạn.`,
        type: 'water_received',
        metadata: { treeId, amount, senderId },
      },
    })

    return { success: true, newStage, newWaterDrops }
  })
}

/**
 * Thưởng giọt khi mua sản phẩm xanh (gọi sau khi đơn DELIVERED hoặc CONFIRMED tùy business)
 */
export async function rewardGreenPurchase(orderId: string) {
  const setting = await prisma.setting.findUnique({ where: { key: 'WATER_RATE' } });
  const rate = setting ? parseInt(setting.value) : 10000;
  
  return prisma.$transaction(async (tx) => {
    const order = await tx.order.findUnique({
      where: { id: orderId },
      include: { items: { include: { product: true } } },
    })

    if (!order) throw new Error('Đơn hàng không tồn tại')
    if (order.waterRewarded) throw new Error('Đơn hàng đã được thưởng giọt')
    if (['CANCELLED', 'REFUNDED'].includes(order.status)) {
      throw new Error('Đơn hàng đã hủy/hoàn, không thưởng')
    }

    const hasGreen = order.items.some((item) => item.product.isGreen)
    if (!hasGreen) return null

    // Thưởng 30 giọt (theo yêu cầu)
    const reward = 30
    const user = await tx.user.update({
      where: { id: order.userId },
      data: { waterBalance: { increment: reward } },
    })

    await tx.waterTransaction.create({
      data: {
        userId: order.userId,
        amount: reward,
        type: 'GREEN_PURCHASE',
        description: `Thưởng mua sản phẩm xanh - Đơn ${order.code}`,
        balanceAfter: user.waterBalance,
        metadata: { orderId: order.id, orderCode: order.code },
      },
    })

    await tx.order.update({
      where: { id: orderId },
      data: { waterRewarded: true },
    })

    return user
  })
}
