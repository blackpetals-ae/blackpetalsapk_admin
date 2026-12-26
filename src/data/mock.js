// Sample data shown until Shopify is connected.

export const discounts = [
  { id: 'd1', title: 'National Day', code: 'UAE55', value: '15% off', status: 'ACTIVE', used: 48, startsAt: '2026-11-28', endsAt: '2026-12-05' },
  { id: 'd2', title: 'First order', code: 'WELCOME10', value: '10% off', status: 'ACTIVE', used: 211, startsAt: '2026-01-01', endsAt: null },
  { id: 'd3', title: 'Valentine 2026', code: 'LOVE25', value: '25% off', status: 'EXPIRED', used: 390, startsAt: '2026-02-07', endsAt: '2026-02-15' },
]

// Collections (real handles from the app) for the App builder pickers in demo mode.
const IMG = {
  roses: 'https://lh3.googleusercontent.com/aida-public/AB6AXuA2BEnO0vCg5twhOAmP0ypFsAihbQu0IJtRd5DNnkHPKAj99lkdTDjwzkhPvOUjTs_JkPys6DXxBHdqGI6uBkRk5eSjfkHl9hyjBRvVohkqyOaGsnMbe40B80Vw8lO0Ul64Zje78E5nkV87mBU75MRduu7klreQjBF7ICASWIo_FNN2YL_H2VlhCVBwDK0PAzy3hD7esG3fevOsdLXTmnv8E_baa5yCgQiG9H9nacrQYVtmTS_kn9yt_SIxOYUXd5qq3iVdhGY7zOU',
  lilies: 'https://lh3.googleusercontent.com/aida-public/AB6AXuC3EdKQkennaXNox_PkTvbO6II9ftfGj7U0N9UERhHw0njzYvzYnGKKWYD2hGoXQ3iVfgZeKrKWwdTAMyMqKrdtk4x6F5umx8oC18Akg-ow2Nh0PwVe3r81b6DYQhcq3ELsH8uZHw31SxswHufA4_WgFMd3r1XXNRI5nFwm1SSztWWqCjbbBq6KnKlOOhjL2MaKkDMq53Sao-Kv73Ezl-uggzNk_3Zs5zAjHEMNUgds0nRDg4BfOyp4UtJ4UKxFJosYZtQmtZGjM_o',
  sunflowers: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDCDb7IO16p4Vio5uWs2Iy6JOqfENHRFaUJFVwiHczi5LC0BmCnBNJc-aqPxNGWeTkD0ly2aQzAARgmmjs9AGKzqQwjvah3Whr2l9oRhdJaQlP_QxdPWwNqJ70PC3nz0HR7FQzgfMkWmJWZdr4z454_Q_5Cwh5HJU4--VEBjVpfWEh36zVeuqOdwZlviEd80QmcO4frHnjJ_wKMk-riTiF6aVR0Ido35GRQMzAE_fRUULpim75wVx7Ea8ruw518y6DF5ypLIit8yvE',
  tulips: 'https://lh3.googleusercontent.com/aida-public/AB6AXuB4N6jBi3nIhMjEsxn9cUwi4KItI7E6G2j_kK5WHEID30aeJZ13lhxACkLtjn78lQMRKRt6qnVfwWkYZ5UXOEMCSXx8elSBzYpKNXNyQjzTPd5a2XlRxxun3rV572LoZN2ioo6dbQThV1k1HlVzo_7Ucr7oqqKcqi8MsXHAaRpG0oP2xy3oIai7tzlMhGqL9BttmLrxpQ9In4Ub5-WB3EoVYljD3wszAvV0giaryPzevE3TPQ8RYX2M5KGVbyX0zTAetR5eaUtHAgs',
}
export const collections = [
  { handle: '100-roses', title: '100 Roses', count: 24, image: IMG.roses },
  { handle: 'preserved-roses', title: 'Preserved Roses', count: 18, image: IMG.roses },
  { handle: 'lily-bouquets', title: 'Lily Bouquets', count: 15, image: IMG.lilies },
  { handle: 'sunflower-bouquets', title: 'Sunflower Bouquets', count: 9, image: IMG.sunflowers },
  { handle: 'tulip-bouquets', title: 'Tulip Bouquets', count: 12, image: IMG.tulips },
  { handle: 'luxury-bouquet', title: 'Luxury Bouquets', count: 20, image: IMG.roses },
  { handle: 'balloons', title: 'Balloons', count: 8, image: '' },
  { handle: 'birthday', title: 'Birthday', count: 31, image: IMG.tulips },
  { handle: 'anniversary', title: 'Anniversary', count: 22, image: IMG.roses },
  { handle: 'valentines-special', title: "Valentine's Special", count: 40, image: IMG.roses },
  { handle: 'uae-national-day', title: 'UAE National Day', count: 10, image: IMG.lilies },
  { handle: 'mothers-day', title: "Mother's Day", count: 16, image: IMG.lilies },
]
