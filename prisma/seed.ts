import { PrismaClient, RoleName, Region, SectionType, MissionType } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Seeding database...')

  // ============ ROLES & PERMISSIONS ============
  const roles = [
    { name: RoleName.SUPER_ADMIN, label: 'Super Admin', description: 'Toàn quyền hệ thống' },
    { name: RoleName.ADMIN, label: 'Admin', description: 'Quản trị viên' },
    { name: RoleName.PRODUCT_MANAGER, label: 'Quản lý sản phẩm', description: 'Quản lý sản phẩm & đơn hàng' },
    { name: RoleName.CONTENT_MANAGER, label: 'Quản lý nội dung', description: 'Quản lý bài viết, banner, FAQ' },
    { name: RoleName.COMMUNITY_MANAGER, label: 'Quản lý cộng đồng', description: 'Quản lý thành viên, cây' },
    { name: RoleName.SUPPORT_STAFF, label: 'Nhân viên hỗ trợ', description: 'Hỗ trợ khách hàng' },
  ]

  for (const r of roles) {
    await prisma.role.upsert({
      where: { name: r.name },
      update: { label: r.label, description: r.description },
      create: r,
    })
  }
  console.log('✅ Roles seeded')

  // Permissions
  const modules = ['users', 'products', 'categories', 'orders', 'trees', 'species', 'missions', 'posts', 'banners', 'campaigns', 'faqs', 'reviews', 'partners', 'settings', 'roles', 'audit', 'transactions', 'notifications', 'homepage', 'dashboard']
  const actions = ['view', 'create', 'update', 'delete']
  const permissions = []
  for (const m of modules) {
    for (const a of actions) {
      permissions.push({ code: `${m}.${a}`, label: `${a} ${m}`, module: m, action: a })
    }
  }
  for (const p of permissions) {
    await prisma.permission.upsert({ where: { code: p.code }, update: {}, create: p })
  }
  console.log(`✅ ${permissions.length} permissions seeded`)

  // Gán full permission cho SUPER_ADMIN & ADMIN
  const allPerms = await prisma.permission.findMany()
  const superRole = await prisma.role.findUnique({ where: { name: RoleName.SUPER_ADMIN } })
  const adminRole = await prisma.role.findUnique({ where: { name: RoleName.ADMIN } })
  for (const role of [superRole, adminRole]) {
    if (!role) continue
    for (const p of allPerms) {
      await prisma.rolePermission.upsert({
        where: { roleId_permissionId: { roleId: role.id, permissionId: p.id } },
        update: {},
        create: { roleId: role.id, permissionId: p.id },
      })
    }
  }
  console.log('✅ Role permissions assigned')

  // ============ USERS ============
  const superRoleDb = await prisma.role.findUnique({ where: { name: RoleName.SUPER_ADMIN } })
  const adminPassword = await bcrypt.hash('Admin@123456', 12)

  const superAdmin = await prisma.user.upsert({
    where: { email: 'super@comem.vn' },
    update: {},
    create: {
      email: 'super@comem.vn',
      passwordHash: adminPassword,
      name: 'Super Admin',
      userCode: 'CM-SUPER01',
      role: 'ADMIN',
      roleId: superRoleDb?.id,
      waterBalance: 0,
    },
  })
  console.log(`✅ Super Admin: ${superAdmin.email} / Admin@123456`)

  const admin = await prisma.user.upsert({
    where: { email: 'admin@comem.vn' },
    update: {},
    create: {
      email: 'admin@comem.vn',
      passwordHash: adminPassword,
      name: 'Admin Cỏ Mềm',
      userCode: 'CM-ADMIN01',
      role: 'ADMIN',
      roleId: superRoleDb?.id,
      waterBalance: 100,
    },
  })
  console.log(`✅ Admin: ${admin.email} / Admin@123456`)

  const userPassword = await bcrypt.hash('User@123456', 12)
  const user = await prisma.user.upsert({
    where: { email: 'user@comem.vn' },
    update: {},
    create: {
      email: 'user@comem.vn',
      passwordHash: userPassword,
      name: 'Người Dùng Demo',
      userCode: 'CM-USER01',
      role: 'USER',
      waterBalance: 100,
      totalWatered: 0,
    },
  })
  console.log(`✅ User: ${user.email} / User@123456`)

  // ============ TREE SPECIES ============
  const speciesData = [
    // Miền Bắc
    { name: 'Tre bản địa', scientific: 'Bambusa vulgaris', region: Region.NORTH, purpose: 'Chống xói mòn', climate: 'Nhiệt đới ẩm', soil: 'Phù sa', salinity: 'Thấp', flooding: 'Trung bình' },
    { name: 'Trám', scientific: 'Canarium album', region: Region.NORTH, purpose: 'Phục hồi rừng', climate: 'Cận nhiệt đới', soil: 'Feralit', salinity: 'Thấp', flooding: 'Thấp' },
    { name: 'Lim xanh', scientific: 'Erythrophleum fordii', region: Region.NORTH, purpose: 'Phục hồi rừng đầu nguồn', climate: 'Cận nhiệt đới', soil: 'Feralit', salinity: 'Thấp', flooding: 'Thấp' },
    { name: 'Dổi', scientific: 'Michelia mediocris', region: Region.NORTH, purpose: 'Phục hồi rừng', climate: 'Cận nhiệt đới', soil: 'Feralit', salinity: 'Thấp', flooding: 'Thấp' },
    { name: 'Lát hoa', scientific: 'Chukrasia tabularis', region: Region.NORTH, purpose: 'Phục hồi rừng', climate: 'Nhiệt đới', soil: 'Feralit', salinity: 'Thấp', flooding: 'Thấp' },
    { name: 'Hồi', scientific: 'Illicium verum', region: Region.NORTH, purpose: 'Kinh tế + phục hồi', climate: 'Cận nhiệt đới', soil: 'Feralit', salinity: 'Thấp', flooding: 'Thấp' },
    // Miền Trung
    { name: 'Phi lao', scientific: 'Casuarina equisetifolia', region: Region.CENTRAL, purpose: 'Chắn cát, chống xói mòn', climate: 'Nhiệt đới gió mùa', soil: 'Cát', salinity: 'Trung bình', flooding: 'Thấp' },
    { name: 'Dầu rái', scientific: 'Dipterocarpus alatus', region: Region.CENTRAL, purpose: 'Phục hồi rừng', climate: 'Nhiệt đới', soil: 'Feralit', salinity: 'Thấp', flooding: 'Trung bình' },
    { name: 'Sao đen', scientific: 'Hopea odorata', region: Region.CENTRAL, purpose: 'Phục hồi rừng', climate: 'Nhiệt đới', soil: 'Feralit', salinity: 'Thấp', flooding: 'Trung bình' },
    // Miền Nam
    { name: 'Đước', scientific: 'Rhizophora apiculata', region: Region.SOUTH, purpose: 'Bảo vệ bờ biển', climate: 'Nhiệt đới', soil: 'Bùn lầy', salinity: 'Cao', flooding: 'Cao' },
    { name: 'Mắm', scientific: 'Avicennia marina', region: Region.SOUTH, purpose: 'Bảo vệ bờ biển', climate: 'Nhiệt đới', soil: 'Bùn', salinity: 'Cao', flooding: 'Cao' },
    { name: 'Bần', scientific: 'Sonneratia caseolaris', region: Region.SOUTH, purpose: 'Bảo vệ bờ sông', climate: 'Nhiệt đới', soil: 'Bùn', salinity: 'Trung bình', flooding: 'Cao' },
    { name: 'Dừa nước', scientific: 'Nypa fruticans', region: Region.SOUTH, purpose: 'Bảo vệ bờ sông', climate: 'Nhiệt đới', soil: 'Bùn', salinity: 'Trung bình', flooding: 'Cao' },
    { name: 'Tràm', scientific: 'Melaleuca cajuputi', region: Region.SOUTH, purpose: 'Phục hồi đất ngập', climate: 'Nhiệt đới', soil: 'Phèn', salinity: 'Thấp', flooding: 'Cao' },
  ]
  for (const s of speciesData) {
    await prisma.treeSpecies.upsert({
      where: { id: s.name.toLowerCase().replace(/\s+/g, '-') },
      update: {},
      create: {
        id: s.name.toLowerCase().replace(/\s+/g, '-'),
        ...s,
        description: `${s.name} - phù hợp vùng ${s.region === 'NORTH' ? 'Bắc' : s.region === 'CENTRAL' ? 'Trung' : 'Nam'}`,
      },
    })
  }
  console.log(`✅ ${speciesData.length} tree species seeded`)

  // ============ CATEGORIES & PRODUCTS ============
  const categories = [
    { name: 'Cây xanh & Hạt giống', slug: 'cay-xanh' },
    { name: 'Sản phẩm từ thiên nhiên', slug: 'thien-nhien' },
    { name: 'Đồ dùng tái chế', slug: 'tai-che' },
    { name: 'Quà tặng xanh', slug: 'qua-tang' },
  ]
  for (const c of categories) {
    await prisma.category.upsert({ where: { slug: c.slug }, update: {}, create: c })
  }
  console.log(`✅ ${categories.length} categories seeded`)

  const catList = await prisma.category.findMany()
  const catMap = Object.fromEntries(catList.map((c) => [c.slug, c.id]))

  const products = [
    { name: 'Cây Sen Đá Mini', slug: 'sen-da-mini', price: 85000, comparePrice: 120000, stock: 50, isGreen: true, categoryId: catMap['cay-xanh'] },
    { name: 'Hạt giống Cây Bàng', slug: 'hat-bang', price: 45000, stock: 100, isGreen: true, categoryId: catMap['cay-xanh'] },
    { name: 'Túi Vải Canvas Cỏ Mềm', slug: 'tui-canvas', price: 150000, comparePrice: 200000, stock: 30, isGreen: true, categoryId: catMap['tai-che'] },
    { name: 'Bình Gốm Trồng Cây', slug: 'binh-gom', price: 120000, stock: 25, isGreen: false, categoryId: catMap['cay-xanh'] },
    { name: 'Trà Thảo Mộc Hữu Cơ', slug: 'tra-thao-moc', price: 95000, stock: 60, isGreen: true, categoryId: catMap['thien-nhien'] },
    { name: 'Nến Sáp Ong Thiên Nhiên', slug: 'nen-sap-ong', price: 180000, comparePrice: 220000, stock: 20, isGreen: true, categoryId: catMap['thien-nhien'] },
    { name: 'Bộ Dụng Cụ Làm Vườn', slug: 'dung-cu-lam-vuon', price: 250000, stock: 15, isGreen: true, categoryId: catMap['cay-xanh'] },
    { name: 'Hộp Quà Xanh', slug: 'hop-qua-xanh', price: 350000, comparePrice: 450000, stock: 10, isGreen: true, categoryId: catMap['qua-tang'] },
    { name: 'Ống Hút Tre', slug: 'ong-hut-tre', price: 35000, stock: 200, isGreen: true, categoryId: catMap['tai-che'] },
    { name: 'Ly Thủy Tinh Tái Chế', slug: 'ly-thuy-tinh', price: 75000, stock: 40, isGreen: true, categoryId: catMap['tai-che'] },
  ]
  for (let i = 0; i < products.length; i++) {
    const p = products[i]
    await prisma.product.upsert({
      where: { slug: p.slug },
      update: {},
      create: {
        ...p,
        code: `SP-${String(i + 1).padStart(4, '0')}`,
        description: `Sản phẩm ${p.name} chất lượng cao, thân thiện môi trường.`,
        ingredients: 'Nguyên liệu tự nhiên',
        origin: 'Việt Nam',
        usage: 'Sử dụng theo hướng dẫn',
        isFeatured: i < 4,
        isBestSeller: i < 3,
      },
    })
  }
  console.log(`✅ ${products.length} products seeded`)

  // ============ MISSIONS ============
  const missions = [
    { code: 'DAILY_CHECKIN', name: 'Điểm danh hàng ngày', description: 'Điểm danh mỗi ngày nhận 5 giọt', type: MissionType.DAILY_CHECKIN, reward: 5, isDaily: true },
    { code: 'SHARE_CAMPAIGN', name: 'Chia sẻ chiến dịch', description: 'Chia sẻ chiến dịch xanh nhận 15 giọt', type: MissionType.SHARE_CAMPAIGN, reward: 15, isDaily: true },
    { code: 'SHARE_POST', name: 'Chia sẻ bài viết', description: 'Chia sẻ bài viết cộng đồng nhận 15 giọt', type: MissionType.SHARE_POST, reward: 15, isDaily: true },
    { code: 'BUY_GREEN', name: 'Mua sản phẩm xanh', description: 'Mua sản phẩm xanh nhận 30 giọt', type: MissionType.BUY_GREEN_PRODUCT, reward: 30, isDaily: false },
    { code: 'WATER_FRIEND', name: 'Tưới cây bạn bè', description: 'Tưới nước cho cây bạn bè', type: MissionType.WATER_FRIEND, reward: 3, isDaily: true },
    { code: 'COMPLETE_TREE', name: 'Hoàn thành cây', description: 'Hoàn thành 1 cây nhận 50 giọt', type: MissionType.COMPLETE_TREE, reward: 50, isDaily: false },
  ]
  for (const m of missions) {
    await prisma.mission.upsert({ where: { code: m.code }, update: {}, create: { ...m, isActive: true } })
  }
  console.log(`✅ ${missions.length} missions seeded`)

  // ============ CAMPAIGNS ============
  const campaigns = [
    { title: 'Trồng cây gây rừng 2025', slug: 'trong-cay-2025', content: 'Chung tay trồng 1 triệu cây xanh', shareReward: 15 },
    { title: 'Bảo vệ bờ biển miền Tây', slug: 'bao-ve-bo-bien', content: 'Trồng đước, mắm chống sạt lở', shareReward: 15 },
    { title: 'Phục hồi rừng đầu nguồn', slug: 'phuc-hoi-rung', content: 'Trồng lim, dổi phục hồi rừng', shareReward: 15 },
    { title: 'Giảm rác thải nhựa', slug: 'giam-rac-thai', content: 'Sử dụng sản phẩm tái chế', shareReward: 15 },
  ]
  for (const c of campaigns) {
    await prisma.campaign.upsert({ where: { slug: c.slug }, update: {}, create: { ...c, isActive: true } })
  }
  console.log(`✅ ${campaigns.length} campaigns seeded`)

  // ============ BANNERS ============
  const banners = [
    { title: 'Trồng cây xanh - Lan tỏa yêu thương', image: 'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?w=1600&h=600&fit=crop', link: '/cay', sortOrder: 1, position: 'homepage' },
    { title: 'Mua sản phẩm xanh - Nhận 30 giọt', image: 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=1600&h=600&fit=crop', link: '/san-pham', sortOrder: 2, position: 'homepage' },
    { title: 'Chung tay bảo vệ môi trường', image: 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=1600&h=600&fit=crop', link: '/cong-dong', sortOrder: 3, position: 'homepage' },
  ]
  for (const b of banners) {
    await prisma.banner.create({ data: { ...b, isActive: true } }).catch(() => {})
  }
  console.log(`✅ ${banners.length} banners seeded`)

  // ============ ACHIEVEMENTS ============
  const achievements = [
    { code: 'NEWBIE', name: 'Người mới bắt đầu', description: 'Đăng ký tài khoản', icon: '🌱', condition: { type: 'register' }, rewardWater: 5 },
    { code: 'FIRST_TREE', name: 'Người chăm sóc cây', description: 'Trồng cây đầu tiên', icon: '🌿', condition: { type: 'trees', value: 1 }, rewardWater: 10 },
    { code: 'TREE_MASTER', name: 'Người nuôi dưỡng cây xanh', description: 'Hoàn thành 1 cây', icon: '🌳', condition: { type: 'completedTrees', value: 1 }, rewardWater: 30 },
    { code: 'WATER_HERO', name: 'Người tưới nước', description: 'Tưới tổng cộng 100 giọt', icon: '💧', condition: { type: 'totalWatered', value: 100 }, rewardWater: 20 },
    { code: 'SOCIAL', name: 'Người kết nối cộng đồng', description: 'Kết bạn 5 người', icon: '🤝', condition: { type: 'friends', value: 5 }, rewardWater: 25 },
  ]
  for (const a of achievements) {
    await prisma.achievement.upsert({ where: { code: a.code }, update: {}, create: a })
  }
  console.log(`✅ ${achievements.length} achievements seeded`)

  // ============ FAQS ============
  const faqs = [
    { question: 'Cỏ Mềm là gì?', answer: 'Cỏ Mềm là nền tảng kết hợp mua sắm sản phẩm xanh, trồng cây ảo và cộng đồng yêu môi trường.', category: 'general', sortOrder: 1 },
    { question: 'Làm sao để nhận giọt nước?', answer: 'Bạn có thể nhận giọt nước bằng cách điểm danh hàng ngày (+5), chia sẻ chiến dịch/bài viết (+15), mua sản phẩm xanh (+30).', category: 'water', sortOrder: 2 },
    { question: 'Cây phát triển qua những giai đoạn nào?', answer: 'Cây có 4 giai đoạn: Gieo hạt (0-49 giọt), Cây con (50-149 giọt), Trưởng thành (150-299 giọt), Hoàn thành (300+ giọt).', category: 'tree', sortOrder: 3 },
    { question: 'Tôi có thể tưới cây cho bạn bè không?', answer: 'Có, bạn có thể tưới 1, 3, 5, 10 giọt hoặc số lượng tùy chỉnh cho cây của bạn bè.', category: 'community', sortOrder: 4 },
    { question: 'Sản phẩm xanh là gì?', answer: 'Sản phẩm xanh là sản phẩm thân thiện môi trường, khi mua bạn nhận thêm 30 giọt nước.', category: 'shop', sortOrder: 5 },
  ]
  for (const f of faqs) {
    await prisma.faq.create({ data: { ...f, isActive: true } }).catch(() => {})
  }
  console.log(`✅ ${faqs.length} FAQs seeded`)

  // ============ PARTNERS ============
  const partners = [
    { name: 'Green Vietnam', logo: 'https://via.placeholder.com/200x100?text=Green+VN', website: 'https://example.com', sortOrder: 1 },
    { name: 'EcoLife', logo: 'https://via.placeholder.com/200x100?text=EcoLife', website: 'https://example.com', sortOrder: 2 },
    { name: 'Forest Fund', logo: 'https://via.placeholder.com/200x100?text=Forest+Fund', website: 'https://example.com', sortOrder: 3 },
    { name: 'BlueSea', logo: 'https://via.placeholder.com/200x100?text=BlueSea', website: 'https://example.com', sortOrder: 4 },
  ]
  for (const p of partners) {
    await prisma.partner.create({ data: { ...p, isActive: true } }).catch(() => {})
  }
  console.log(`✅ ${partners.length} partners seeded`)

  // ============ HOMEPAGE SECTIONS ============
  const sections = [
    { type: SectionType.HERO, title: 'Trồng cây xanh, lan tỏa yêu thương', subtitle: 'Tích lũy giọt nước, trồng cây ảo, kết nối cộng đồng', sortOrder: 1 },
    { type: SectionType.STATS, title: 'Thống kê cộng đồng', sortOrder: 2 },
    { type: SectionType.BANNER, title: 'Banner', sortOrder: 3 },
    { type: SectionType.FEATURED_PRODUCTS, title: 'Sản phẩm nổi bật', sortOrder: 4 },
    { type: SectionType.CATEGORIES, title: 'Danh mục sản phẩm', sortOrder: 5 },
    { type: SectionType.BEST_SELLERS, title: 'Sản phẩm bán chạy', sortOrder: 6 },
    { type: SectionType.NEW_PRODUCTS, title: 'Sản phẩm mới', sortOrder: 7 },
    { type: SectionType.HOW_TO, title: 'Cách hoạt động', sortOrder: 8 },
    { type: SectionType.PLANT_TREE, title: 'Trồng cây ảo', sortOrder: 9 },
    { type: SectionType.COMMUNITY_GARDEN, title: 'Vườn cây cộng đồng', sortOrder: 10 },
    { type: SectionType.WATER_FRIENDS, title: 'Tưới nước bạn bè', sortOrder: 11 },
    { type: SectionType.RANKING, title: 'Bảng xếp hạng', sortOrder: 12 },
    { type: SectionType.CAMPAIGNS, title: 'Chiến dịch môi trường', sortOrder: 13 },
    { type: SectionType.NEWS, title: 'Tin tức xanh', sortOrder: 14 },
    { type: SectionType.PARTNERS, title: 'Đối tác', sortOrder: 15 },
    { type: SectionType.REVIEWS, title: 'Đánh giá khách hàng', sortOrder: 16 },
    { type: SectionType.FAQ, title: 'Câu hỏi thường gặp', sortOrder: 17 },
    { type: SectionType.NEWSLETTER, title: 'Đăng ký nhận tin', sortOrder: 18 },
  ]
  for (const s of sections) {
    await prisma.homepageSection.create({ data: { ...s, isActive: true } }).catch(() => {})
  }
  console.log(`✅ ${sections.length} homepage sections seeded`)

  // ============ SYSTEM SETTINGS ============
  const settings = [
    { key: 'site.name', value: 'Cỏ Mềm', group: 'general', label: 'Tên website' },
    { key: 'site.logo', value: '/logo.png', group: 'general', label: 'Logo' },
    { key: 'site.email', value: 'contact@comem.vn', group: 'contact', label: 'Email liên hệ' },
    { key: 'site.phone', value: '0901234567', group: 'contact', label: 'Số điện thoại' },
    { key: 'site.address', value: '123 Nguyễn Huệ, Q.1, TP.HCM', group: 'contact', label: 'Địa chỉ' },
    { key: 'reward.register', value: '10', type: 'number', group: 'reward', label: 'Thưởng đăng ký' },
    { key: 'reward.checkin', value: '5', type: 'number', group: 'reward', label: 'Thưởng điểm danh' },
    { key: 'reward.share_campaign', value: '15', type: 'number', group: 'reward', label: 'Thưởng share chiến dịch' },
    { key: 'reward.share_post', value: '15', type: 'number', group: 'reward', label: 'Thưởng share bài viết' },
    { key: 'reward.green_purchase', value: '30', type: 'number', group: 'reward', label: 'Thưởng mua xanh' },
    { key: 'shipping.fee', value: '30000', type: 'number', group: 'shipping', label: 'Phí ship' },
    { key: 'shipping.free_threshold', value: '300000', type: 'number', group: 'shipping', label: 'Miễn ship từ' },
    { key: 'site.description', value: 'Nền tảng trồng cây ảo & mua sắm xanh', group: 'seo', label: 'Mô tả SEO' },
    { key: 'site.keywords', value: 'trồng cây, môi trường, xanh, sinh thái', group: 'seo', label: 'Từ khóa SEO' },
  ]
  for (const s of settings) {
    await prisma.systemSetting.upsert({
      where: { key: s.key },
      update: {},
      create: { ...s, type: s.type || 'string' },
    })
  }
  console.log(`✅ ${settings.length} settings seeded`)

  // ============ POSTS ============
  const posts = [
    { content: 'Hôm nay mình vừa hoàn thành cây Đước đầu tiên! Cảm ơn mọi người đã tưới nước 💚', authorId: user.id },
    { content: 'Mẹo: Điểm danh mỗi sáng để không bỏ lỡ 5 giọt nước nhé mọi người!', authorId: admin.id },
    { content: 'Vừa mua túi canvas Cỏ Mềm, chất lượng tốt mà còn nhận 30 giọt 🌿', authorId: user.id },
  ]
  for (const p of posts) {
    await prisma.post.create({ data: { ...p, images: [] } }).catch(() => {})
  }
  console.log(`✅ ${posts.length} posts seeded`)

  // ============ COUPONS ============
  const coupons = [
    { code: 'WELCOME10', description: 'Giảm 10% đơn đầu tiên', type: 'PERCENT', value: 10, minOrder: 100000, maxDiscount: 50000, usageLimit: 100 },
    { code: 'GREEN50K', description: 'Giảm 50k cho đơn xanh', type: 'FIXED', value: 50000, minOrder: 300000, usageLimit: 50 },
    { code: 'FREESHIP', description: 'Miễn phí vận chuyển', type: 'FIXED', value: 30000, minOrder: 200000, usageLimit: 200 },
  ]
  for (const c of coupons) {
    await prisma.coupon.create({ data: { ...c, isActive: true } }).catch(() => {})
  }
  console.log(`✅ ${coupons.length} coupons seeded`)

  console.log('🎉 Seed completed!')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
