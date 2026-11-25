/* ============================================================
   NPX E-Commerce — Katalog data
   Dua usaha: Roku Star (buket) dan Bengkel Mamak (oli & sparepart)
   ============================================================ */
(function () {
  'use strict';

  const shops = [
    {
      id: 'bloom',
      image: 'assets/img/shops/bloom.jpg',
      name: 'Roku Star',
      tagline: 'Fresh flower & gift studio',
      location: 'Medan',
      rating: 4.9,
      ratingCount: 6120,
      followers: '12,4rb',
      response: '< 5 menit',
      since: 2019,
      badge: 'Mall',
      description: 'Roku Star merangkai bunga segar pilihan setiap pagi. Melayani buket custom, box flower, hingga paket hadiah untuk momen spesialmu. Same day delivery area Medan.',
      vouchers: [
        { code: 'BUNGA15', label: 'Diskon 15% min. Rp120rb' },
        { code: 'GRATISONGKIR', label: 'Gratis ongkir min. Rp150rb' }
      ]
    },
    {
      id: 'bengkel',
      image: 'assets/img/shops/bengkel.jpg',
      name: 'Bengkel Mamak',
      tagline: 'Oli & sparepart original',
      location: 'Medan',
      rating: 4.8,
      ratingCount: 4380,
      followers: '8,2rb',
      response: '< 10 menit',
      since: 2016,
      badge: 'Star+',
      description: 'Bengkel Mamak menyediakan oli, sparepart, dan aksesoris original untuk motor dan mobil. Semua produk dicek sebelum dikirim. Tersedia jasa pasang dan booking servis di workshop Medan.',
      vouchers: [
        { code: 'NPX10', label: 'Diskon 10% min. Rp100rb' }
      ]
    }
  ];

  const categories = [
    { id: 'buket', label: 'Buket Bunga', icon: '💐', tint: 'rose' },
    { id: 'oli', label: 'Oli & Cairan', icon: '🛢️', tint: 'amber' },
    { id: 'sparepart', label: 'Sparepart', icon: '⚙️', tint: 'steel' },
    { id: 'aksesoris', label: 'Helm & Aksesoris', icon: '🪖', tint: 'blue' },
    { id: 'jasa', label: 'Jasa Bengkel', icon: '🔧', tint: 'green' }
  ];

  const products = [
    /* ====================== BUKET ====================== */
    {
      id: 'bq-01',
      image: 'assets/img/products/bq-01.jpg',
      name: 'Buket Mawar Merah Premium — Fresh Flower',
      shop: 'bloom',
      group: 'buket',
      type: 'buket',
      rating: 4.9,
      sold: 2400,
      stock: 42,
      badge: 'Terlaris',
      freeShipping: true,
      flash: true,
      variantLabel: 'Jumlah Tangkai',
      variants: [
        { label: '12 Tangkai', price: 149000, original: 249000, stock: 18 },
        { label: '24 Tangkai', price: 239000, original: 349000, stock: 14 },
        { label: '36 Tangkai', price: 329000, original: 459000, stock: 10 }
      ],
      description: 'Buket mawar merah segar yang dirangkai tangan oleh florist Roku Star. Cocok untuk anniversary, ulang tahun, atau kejutan untuk orang tersayang. Setiap buket dilengkapi kartu ucapan gratis dan wrapping premium korean style.',
      specs: [
        ['Bunga', 'Mawar merah segar grade A'],
        ['Rangkaian', 'Hand-tied bouquet'],
        ['Wrapping', 'Korean style + pita satin'],
        ['Bonus', 'Kartu ucapan & air floral'],
        ['Ketahanan', '5–7 hari dengan perawatan']
      ],
      tags: ['Fresh flower', 'Kartu ucapan gratis', 'Same day Medan']
    },
    {
      id: 'bq-02',
      image: 'assets/img/products/bq-02.jpg',
      name: 'Buket Bunga Kertas Handmade — Custom Warna',
      shop: 'bloom',
      group: 'buket',
      type: 'buket',
      rating: 4.8,
      sold: 1200,
      stock: 65,
      badge: 'Handmade',
      freeShipping: true,
      flash: false,
      variantLabel: 'Ukuran',
      variants: [
        { label: 'Mini', price: 69000, original: 99000, stock: 25 },
        { label: 'Standar', price: 89000, original: 129000, stock: 25 },
        { label: 'Jumbo', price: 119000, original: 169000, stock: 15 }
      ],
      description: 'Buket bunga kertas yang dibuat satu per satu oleh tangan. Tahan lama, tidak perlu air, dan warnanya bisa kamu custom sesuai keinginan. Pilihan ramah lingkungan untuk hadiah yang tak lekang waktu.',
      specs: [
        ['Material', 'Kertas crepe premium'],
        ['Warna', 'Bisa custom (chat penjual)'],
        ['Wrapping', 'Kraft paper + pita satin'],
        ['Ketahanan', 'Bertahan hingga 1 tahun'],
        ['Produksi', '2–3 hari kerja']
      ],
      tags: ['Handmade', 'Custom warna', 'Ramah lingkungan']
    },
    {
      id: 'bq-03',
      image: 'assets/img/products/bq-03.jpg',
      name: 'Buket Snack & Cokelat — Isi 12 Pcs',
      shop: 'bloom',
      group: 'buket',
      type: 'buket',
      rating: 4.9,
      sold: 3100,
      stock: 28,
      badge: 'Best Seller',
      freeShipping: true,
      flash: true,
      variantLabel: 'Paket',
      variants: [
        { label: 'Reguler', price: 125000, original: 175000, stock: 18 },
        { label: 'Premium', price: 185000, original: 245000, stock: 10 }
      ],
      description: 'Bukan cuma buket biasa — buket snack berisi cokelat dan jajanan favorit yang disusun rapi dengan wrapping transparan premium. Cocok untuk hadiah ulang tahun, wisuda, atau sekadar bikin someone day.',
      specs: [
        ['Isi', '12 pcs snack & cokelat original'],
        ['Wrapping', 'Cellophane premium + pita'],
        ['Kartu ucapan', 'Gratis, bisa custom'],
        ['Shelf life', 'Sesuai kemasan masing-masing'],
        ['Custom', 'Bisa request isi (chat dulu)']
      ],
      tags: ['Cokelat original', 'Bisa custom', 'Siap kirim']
    },
    {
      id: 'bq-04',
      image: 'assets/img/products/bq-04.jpg',
      name: 'Buket Uang Custom — Money Bouquet',
      shop: 'bloom',
      group: 'buket',
      type: 'buket',
      rating: 4.8,
      sold: 860,
      stock: 15,
      badge: 'Custom',
      freeShipping: false,
      flash: false,
      variantLabel: 'Jumlah Lembar',
      variants: [
        { label: '10 Lembar', price: 199000, original: 259000, stock: 9 },
        { label: '20 Lembar', price: 299000, original: 379000, stock: 6 }
      ],
      description: 'Buket uang custom dengan rangkaian yang rapi dan elegan. Harga di atas adalah biaya rangkaian dan wrapping; isi uang tidak termasuk. Kamu bisa mengirimkan uang sendiri atau meminta florist menyiapkannya (biaya terpisah).',
      specs: [
        ['Jasa', 'Rangkaian & wrapping money bouquet'],
        ['Isi uang', 'Tidak termasuk dalam harga'],
        ['Wrapping', 'Box premium + pita satin'],
        ['Custom', 'Nominal & pecahan bebas'],
        ['Produksi', '1–2 hari kerja']
      ],
      tags: ['Custom', 'Hadiah unik', 'Box premium']
    },
    {
      id: 'bq-05',
      image: 'assets/img/products/bq-05.jpg',
      name: 'Buket Bunga Matahari Ceria — Sunflower',
      shop: 'bloom',
      group: 'buket',
      type: 'buket',
      rating: 4.9,
      sold: 1500,
      stock: 30,
      badge: 'Fresh',
      freeShipping: true,
      flash: false,
      variantLabel: 'Jumlah Tangkai',
      variants: [
        { label: '5 Tangkai', price: 139000, original: 189000, stock: 14 },
        { label: '7 Tangkai', price: 179000, original: 239000, stock: 10 },
        { label: '10 Tangkai', price: 239000, original: 319000, stock: 6 }
      ],
      description: 'Bunga matahari segar dengan warna kuning cerah yang bikin hari langsung happy. Dirangkai bersama baby\'s breath dan daun eucalyptus, dibungkus kertas kraft natural. Cocok untuk ucapan selamat, get well soon, atau hadiah tanpa alasan.',
      specs: [
        ['Bunga', 'Helianthus annuus segar'],
        ['Pelengkap', 'Baby\'s breath & eucalyptus'],
        ['Wrapping', 'Kraft paper natural'],
        ['Bonus', 'Kartu ucapan'],
        ['Ketahanan', '4–6 hari']
      ],
      tags: ['Fresh flower', 'Warna cerah', 'Kraft wrapping']
    },
    {
      id: 'bq-06',
      image: 'assets/img/products/bq-06.jpg',
      name: 'Buket Wisuda Pita Satin — Custom Nama',
      shop: 'bloom',
      group: 'buket',
      type: 'buket',
      rating: 4.8,
      sold: 2100,
      stock: 48,
      badge: 'Favorit Wisuda',
      freeShipping: true,
      flash: false,
      variantLabel: 'Pilihan Pita',
      variants: [
        { label: 'Happy Graduation', price: 99000, original: 149000, stock: 20 },
        { label: 'Congrats', price: 109000, original: 159000, stock: 16 },
        { label: 'Custom Nama', price: 119000, original: 169000, stock: 12 }
      ],
      description: 'Rayakan momen kelulusan dengan buket pita satin yang elegan. Pita bisa custom tulisan nama atau ucapan. Rangkaian bunga kering dan fresh dirancang agar tetap cantik sepanjang hari wisuda.',
      specs: [
        ['Pita', 'Satin premium, custom tulisan'],
        ['Bunga', 'Mix fresh & dried flower'],
        ['Wrapping', 'Paper premium'],
        ['Bonus', 'Kartu ucapan'],
        ['Produksi', '2 hari kerja']
      ],
      tags: ['Custom nama', 'Wisuda', 'Cantik untuk foto']
    },
    {
      id: 'bq-07',
      image: 'assets/img/products/bq-07.jpg',
      name: 'Box Mawar Pink Premium — Round Box',
      shop: 'bloom',
      group: 'buket',
      type: 'buket',
      rating: 4.9,
      sold: 740,
      stock: 20,
      badge: 'Premium',
      freeShipping: true,
      flash: true,
      variantLabel: 'Jumlah Mawar',
      variants: [
        { label: '12 Mawar', price: 209000, original: 299000, stock: 12 },
        { label: '24 Mawar', price: 369000, original: 499000, stock: 8 }
      ],
      description: 'Box mawar pink premium dengan susunan rapat dan tampilan mewah. Box bulat eksklusif dengan finishing pita satin. Pilihan sempurna untuk anniversary, lamaran, atau hadiah istimewa.',
      specs: [
        ['Bunga', 'Mawar pink fresh grade A'],
        ['Box', 'Round hat box premium'],
        ['Wrapping', 'Pita satin + kartu'],
        ['Bonus', 'Air floral & kartu ucapan'],
        ['Ketahanan', '5–7 hari']
      ],
      tags: ['Premium', 'Anniversary', 'Fresh flower']
    },
    {
      id: 'bq-08',
      image: 'assets/img/products/bq-08.jpg',
      name: 'Buket Bunga Kering Estetik — Everlasting',
      shop: 'bloom',
      group: 'buket',
      type: 'buket',
      rating: 4.8,
      sold: 980,
      stock: 34,
      badge: 'Estetik',
      freeShipping: true,
      flash: false,
      variantLabel: 'Ukuran',
      variants: [
        { label: 'Standar', price: 159000, original: 219000, stock: 20 },
        { label: 'Jumbo', price: 199000, original: 279000, stock: 14 }
      ],
      description: 'Buket bunga kering bergaya estetik dengan palet warna earthy. Tidak perlu air dan tahan lama hingga berbulan-bulan. Pas untuk dekorasi kamar, hadiah housewarming, atau kado untuk pecinta interior.',
      specs: [
        ['Bunga', 'Mix dried flower pilihan'],
        ['Palet', 'Earthy lavender & cream'],
        ['Ketahanan', '6–12 bulan'],
        ['Wrapping', 'Paper linen + pita'],
        ['Perawatan', 'Cukup jauhkan dari air']
      ],
      tags: ['Everlasting', 'Dekorasi kamar', 'Estetik']
    },
    {
      id: 'bq-09',
      image: 'assets/img/products/bq-09.jpg',
      name: 'Buket Boneka Teddy + Bunga — Cute Gift',
      shop: 'bloom',
      group: 'buket',
      type: 'buket',
      rating: 4.9,
      sold: 1300,
      stock: 25,
      badge: 'Best Seller',
      freeShipping: true,
      flash: false,
      variantLabel: 'Ukuran Teddy',
      variants: [
        { label: '25 cm', price: 179000, original: 239000, stock: 15 },
        { label: '40 cm', price: 239000, original: 319000, stock: 10 }
      ],
      description: 'Kombinasi boneka teddy lembut dan rangkaian bunga yang manis. Boneka bisa dipeluk dan bunganya tahan lama. Hadiah dua dalam satu yang bikin penerima langsung tersenyum.',
      specs: [
        ['Boneka', 'Teddy bear plush premium'],
        ['Bunga', 'Mix fresh & artificial flower'],
        ['Wrapping', 'Paper premium + pita'],
        ['Bonus', 'Kartu ucapan'],
        ['Ukuran', '25 cm / 40 cm']
      ],
      tags: ['Hadiah couple', 'Teddy plush', 'Ready stock']
    },
    {
      id: 'bq-10',
      image: 'assets/img/products/bq-10.jpg',
      name: 'Paket Buket + Kartu Ucapan — Bebas Pilih',
      shop: 'bloom',
      group: 'buket',
      type: 'buket',
      rating: 4.8,
      sold: 1800,
      stock: 38,
      badge: 'Hemat',
      freeShipping: true,
      flash: false,
      variantLabel: 'Tema Kartu',
      variants: [
        { label: 'Ulang Tahun', price: 129000, original: 169000, stock: 14 },
        { label: 'Wisuda', price: 129000, original: 169000, stock: 14 },
        { label: 'Anniversary', price: 129000, original: 169000, stock: 10 }
      ],
      description: 'Paket buket bunga segar plus kartu ucapan premium yang ditulis tangan. Pilih tema kartu sesuai momen, dan tim kami akan menuliskan pesanmu dengan rapi. Tinggal chat pesan yang ingin disampaikan.',
      specs: [
        ['Bunga', 'Mawar & baby\'s breath'],
        ['Kartu', 'Premium card, tulisan tangan'],
        ['Wrapping', 'Korean style'],
        ['Bonus', 'Pita satin'],
        ['Produksi', 'Same day (Medan)']
      ],
      tags: ['Tulisan tangan', 'Same day', 'Hemat']
    },
    {
      id: 'bq-11',
      image: 'assets/img/products/bq-11.jpg',
      name: 'Dried Lavender Bouquet — Aroma Menenangkan',
      shop: 'bloom',
      group: 'buket',
      type: 'buket',
      rating: 4.7,
      sold: 620,
      stock: 22,
      badge: 'New',
      freeShipping: true,
      flash: false,
      variantLabel: 'Ukuran',
      variants: [
        { label: 'Standar', price: 145000, original: 199000, stock: 14 },
        { label: 'Premium', price: 195000, original: 259000, stock: 8 }
      ],
      description: 'Buket lavender kering asli dengan aroma menenangkan. Dikeringkan secara alami sehingga warna dan bentuknya bertahan lama. Cocok untuk hadiah, dekorasi meja kerja, atau aromaterapi ruangan.',
      specs: [
        ['Bunga', 'Lavender kering alami'],
        ['Aroma', 'Lembut & menenangkan'],
        ['Ketahanan', 'Hingga 1 tahun'],
        ['Wrapping', 'Linen paper'],
        ['Bonus', 'Kartu ucapan']
      ],
      tags: ['Aromaterapi', 'Dried flower', 'Handmade']
    },
    {
      id: 'bq-12',
      image: 'assets/img/products/bq-12.jpg',
      name: 'Mini Bouquet Meja — Hadiah Kecil Manis',
      shop: 'bloom',
      group: 'buket',
      type: 'buket',
      rating: 4.8,
      sold: 2600,
      stock: 55,
      badge: 'Hemat',
      freeShipping: false,
      flash: false,
      variantLabel: 'Warna',
      variants: [
        { label: 'Pink', price: 65000, original: 89000, stock: 20 },
        { label: 'Putih', price: 85000, original: 109000, stock: 20 },
        { label: 'Ungu', price: 105000, original: 139000, stock: 15 }
      ],
      description: 'Mini bouquet mungil yang pas untuk hadiah kejutan kecil: taruh di meja kerja, tempel di gift box, atau bikin orang tersayang senyum. Tersedia pilihan warna pink, putih, dan ungu.',
      specs: [
        ['Bunga', 'Mini rose & baby\'s breath'],
        ['Ukuran', '±15 cm'],
        ['Warna', 'Pink / Putih / Ungu'],
        ['Wrapping', 'Paper premium'],
        ['Bonus', 'Kartu mini']
      ],
      tags: ['Mini gift', 'Budget friendly', 'Ready stock']
    },

    /* ====================== OLI & SPAREPART ====================== */
    {
      id: 'ot-01',
      image: 'assets/img/products/ot-01.jpg',
      name: 'Oli Shell Helix Ultra 5W-40 — Full Synthetic',
      shop: 'bengkel',
      group: 'otomotif',
      type: 'oli',
      artLabel: '5W-40',
      rating: 4.9,
      sold: 1800,
      stock: 30,
      badge: 'Original',
      freeShipping: true,
      flash: false,
      variantLabel: 'Volume',
      variants: [
        { label: '1 Liter', price: 135000, original: 170000, stock: 12 },
        { label: '2 Liter', price: 265000, original: 320000, stock: 10 },
        { label: '4 Liter', price: 385000, original: 480000, stock: 8 }
      ],
      description: 'Oli mesin full synthetic Shell Helix Ultra 5W-40 untuk performa mesin mobil tetap bersih dan bertenaga. Formula Active Cleansing Technology membantu menghilangkan lumpur mesin. Produk original, segel utuh.',
      specs: [
        ['Tipe', 'Full synthetic'],
        ['Viskositas', '5W-40'],
        ['Cocok untuk', 'Mobil bensin & diesel'],
        ['Kemasan', '1L / 2L / 4L'],
        ['Garansi', 'Segel asli, 100% original']
      ],
      tags: ['100% Original', 'Full synthetic', 'Gratis ongkir']
    },
    {
      id: 'ot-02',
      image: 'assets/img/products/ot-02.jpg',
      name: 'Oli Motul 5100 10W-40 — Semi Synthetic',
      shop: 'bengkel',
      group: 'otomotif',
      type: 'oli',
      artLabel: '10W-40',
      rating: 4.9,
      sold: 3200,
      stock: 48,
      badge: 'Terlaris',
      freeShipping: true,
      flash: true,
      variantLabel: 'Volume',
      variants: [
        { label: '1 Liter', price: 125000, original: 155000, stock: 28 },
        { label: '2 Liter', price: 239000, original: 299000, stock: 20 }
      ],
      description: 'Motul 5100 10W-40 semi synthetic untuk motor 4-tak kesayangan. Memberikan perlindungan optimal untuk harian maupun touring. Teknologi ester membantu menjaga performa mesin tetap halus.',
      specs: [
        ['Tipe', 'Semi synthetic'],
        ['Viskositas', '10W-40'],
        ['Cocok untuk', 'Motor 4-tak'],
        ['Kemasan', '1L / 2L'],
        ['Standar', 'JASO MA2']
      ],
      tags: ['100% Original', 'Touring ready', 'Flash sale']
    },
    {
      id: 'ot-03',
      image: 'assets/img/products/ot-03.jpg',
      name: 'Yamalube Gardan 100ml — Oli Transmisi',
      shop: 'bengkel',
      group: 'otomotif',
      type: 'oli',
      artLabel: 'GEAR',
      rating: 4.8,
      sold: 5600,
      stock: 120,
      badge: 'Hemat',
      freeShipping: false,
      flash: false,
      variantLabel: 'Paket',
      variants: [
        { label: '1 Botol', price: 28000, original: 35000, stock: 80 },
        { label: 'Bundling 3', price: 78000, original: 105000, stock: 40 }
      ],
      description: 'Oli gardan Yamalube 100ml untuk matic dan bebek. Membantu melumasi gir transmisi tetap halus dan mengurangi suara kasar. Cocok untuk perawatan rutin setiap 4.000 km.',
      specs: [
        ['Tipe', 'Gear oil'],
        ['Volume', '100 ml'],
        ['Cocok untuk', 'Motor matic & bebek'],
        ['Interval', 'Setiap 4.000 km'],
        ['Produk', 'Original Yamaha']
      ],
      tags: ['Original', 'Hemat', 'Servis rutin']
    },
    {
      id: 'ot-04',
      image: 'assets/img/products/ot-04.jpg',
      name: 'Busi NGK Iridium — Performa Api Lebih Stabil',
      shop: 'bengkel',
      group: 'otomotif',
      type: 'sparepart',
      rating: 4.9,
      sold: 2200,
      stock: 44,
      badge: 'Original',
      freeShipping: true,
      flash: false,
      variantLabel: 'Tipe',
      variants: [
        { label: 'Iridium Standar', price: 85000, original: 115000, stock: 26 },
        { label: 'Iridium Racing', price: 120000, original: 150000, stock: 18 }
      ],
      description: 'Busi NGK Iridium dengan elektroda tengah berbahan iridium yang menghasilkan percikan api lebih stabil. Membantu pembakaran lebih sempurna, tarikan lebih responsif, dan konsumsi BBM lebih efisien.',
      specs: [
        ['Material', 'Iridium center electrode'],
        ['Cocok untuk', 'Motor & mobil injeksi'],
        ['Garansi', 'Original NGK'],
        ['Pemasangan', 'Bisa dibantu via chat'],
        ['Interval', '40.000–60.000 km']
      ],
      tags: ['100% Original', 'Percikan stabil', 'Gratis ongkir']
    },
    {
      id: 'ot-05',
      image: 'assets/img/products/ot-05.jpg',
      name: 'Kampas Rem Depan Nissin — Pengereman Pakem',
      shop: 'bengkel',
      group: 'otomotif',
      type: 'sparepart',
      rating: 4.8,
      sold: 1450,
      stock: 33,
      badge: 'Original',
      freeShipping: false,
      flash: false,
      variantLabel: 'Tipe Motor',
      variants: [
        { label: 'Beat / Vario', price: 95000, original: 130000, stock: 13 },
        { label: 'NMAX / PCX', price: 105000, original: 140000, stock: 12 },
        { label: 'Mobil (Depan)', price: 185000, original: 240000, stock: 8 }
      ],
      description: 'Kampas rem Nissin original dengan material semi-metalik yang memberikan pengereman pakem dan tahan panas. Cocok untuk pemakaian harian di perkotaan. Pastikan tipe kendaraan sesuai sebelum membeli.',
      specs: [
        ['Material', 'Semi-metallic'],
        ['Cocok untuk', 'Motor matic & mobil'],
        ['Tipe', 'Kampas rem depan'],
        ['Garansi', 'Original Nissin'],
        ['Pemasangan', 'Rekomendasi di bengkel']
      ],
      tags: ['Original', 'Pakem', 'Tahan panas']
    },
    {
      id: 'ot-06',
      image: 'assets/img/products/ot-06.jpg',
      name: 'Helm KYT Full Face — SNI & Double Visor',
      shop: 'bengkel',
      group: 'otomotif',
      type: 'aksesoris',
      rating: 4.9,
      sold: 690,
      stock: 18,
      badge: 'Riding',
      freeShipping: true,
      flash: true,
      variantLabel: 'Ukuran',
      variants: [
        { label: 'M', price: 449000, original: 599000, stock: 7 },
        { label: 'L', price: 469000, original: 619000, stock: 7 },
        { label: 'XL', price: 489000, original: 639000, stock: 4 }
      ],
      description: 'Helm full face KYT dengan double visor, ventilasi maksimal, dan busa removable. Sudah berstandar SNI dan DOT. Desain sporty dengan grafis elegan, nyaman untuk harian maupun touring.',
      specs: [
        ['Tipe', 'Full face'],
        ['Sertifikasi', 'SNI & DOT'],
        ['Ukuran', 'M / L / XL'],
        ['Fitur', 'Double visor, quick release'],
        ['Berat', '±1.500 gram']
      ],
      tags: ['SNI', 'Double visor', 'Gratis ongkir']
    },
    {
      id: 'ot-07',
      image: 'assets/img/products/ot-07.jpg',
      name: 'Ban IRC Tubeless 90/80-14 — Grip Harian',
      shop: 'bengkel',
      group: 'otomotif',
      type: 'sparepart',
      rating: 4.8,
      sold: 1100,
      stock: 22,
      badge: 'Tubeless',
      freeShipping: true,
      flash: false,
      variantLabel: 'Ukuran',
      variants: [
        { label: '90/80-14', price: 235000, original: 310000, stock: 14 },
        { label: '100/80-14', price: 265000, original: 340000, stock: 8 }
      ],
      description: 'Ban IRC tubeless dengan pola tapak yang dirancang untuk cengkeraman optimal di jalan basah maupun kering. Cocok untuk motor matic harian. Ban baru, produksi terbaru, dan disimpan dengan benar.',
      specs: [
        ['Tipe', 'Tubeless'],
        ['Ukuran', '90/80-14 & 100/80-14'],
        ['Cocok untuk', 'Motor matic 14 inci'],
        ['Produksi', 'Batch terbaru'],
        ['Pemasangan', 'Bisa booking bengkel']
      ],
      tags: ['Tubeless', 'Grip basah', 'Gratis ongkir']
    },
    {
      id: 'ot-08',
      image: 'assets/img/products/ot-08.jpg',
      name: 'Rantai & Gir SSS Set — Drive Train Original',
      shop: 'bengkel',
      group: 'otomotif',
      type: 'sparepart',
      rating: 4.8,
      sold: 870,
      stock: 18,
      badge: 'Original',
      freeShipping: true,
      flash: false,
      variantLabel: 'Tipe Motor',
      variants: [
        { label: 'Beat / Scoopy', price: 275000, original: 350000, stock: 10 },
        { label: 'Vario 125/150', price: 295000, original: 370000, stock: 8 }
      ],
      description: 'Set rantai dan gir SSS untuk mengganti drive train motor matic. Material baja kuat dengan finishing anti-karat, menghasilkan tarikan halus dan umur pakai lebih panjang. Disarankan pemasangan oleh mekanik.',
      specs: [
        ['Isi paket', 'Rantai + gir depan + gir belakang'],
        ['Material', 'Baja chrome-moly'],
        ['Cocok untuk', 'Honda matic'],
        ['Garansi', 'Original SSS'],
        ['Pemasangan', 'Booking bengkel tersedia']
      ],
      tags: ['Original', 'Anti karat', 'Set lengkap']
    },
    {
      id: 'ot-09',
      image: 'assets/img/products/ot-09.jpg',
      name: 'Filter Udara K&N High Flow — Napas Mesin Lebih Lega',
      shop: 'bengkel',
      group: 'otomotif',
      type: 'sparepart',
      rating: 4.7,
      sold: 520,
      stock: 14,
      badge: 'Performance',
      freeShipping: true,
      flash: false,
      variantLabel: 'Tipe',
      variants: [
        { label: 'Panel', price: 185000, original: 240000, stock: 8 },
        { label: 'Cone', price: 245000, original: 320000, stock: 6 }
      ],
      description: 'Filter udara K&N high flow yang dapat dicuci ulang. Meningkatkan aliran udara ke mesin sehingga respons gas lebih ringan. Cocok untuk motor dan mobil injeksi. Termasuk panduan pemasangan.',
      specs: [
        ['Tipe', 'Panel / Cone'],
        ['Material', 'Cotton gauze, washable'],
        ['Manfaat', 'Aliran udara lebih baik'],
        ['Perawatan', 'Cuci & re-oil'],
        ['Garansi', 'Original K&N']
      ],
      tags: ['Washable', 'Performance', 'Original']
    },
    {
      id: 'ot-10',
      image: 'assets/img/products/ot-10.jpg',
      name: 'Aki GS Astra 5Ah — Maintenance Free',
      shop: 'bengkel',
      group: 'otomotif',
      type: 'sparepart',
      rating: 4.9,
      sold: 1600,
      stock: 26,
      badge: 'Original',
      freeShipping: true,
      flash: true,
      variantLabel: 'Tipe',
      variants: [
        { label: 'GTZ5S', price: 215000, original: 275000, stock: 14 },
        { label: 'GTZ6V', price: 245000, original: 310000, stock: 12 }
      ],
      description: 'Aki GS Astra maintenance free 12V 5Ah untuk motor injeksi dan mobil kecil. Bebas perawatan, daya starter kuat, dan tahan getaran. Cocok sebagai pengganti aki lama yang sudah lemah.',
      specs: [
        ['Tegangan', '12V'],
        ['Kapasitas', '5Ah'],
        ['Tipe', 'Maintenance free'],
        ['Garansi resmi', '6 bulan'],
        ['Produksi', 'Terbaru']
      ],
      tags: ['Maintenance free', 'Garansi resmi', 'Original']
    },
    {
      id: 'ot-11',
      image: 'assets/img/products/ot-11.jpg',
      name: 'Lampu LED Philips H4 — Terang Hemat Energi',
      shop: 'bengkel',
      group: 'otomotif',
      type: 'sparepart',
      rating: 4.8,
      sold: 980,
      stock: 26,
      badge: 'Terang',
      freeShipping: true,
      flash: false,
      variantLabel: 'Warna Cahaya',
      variants: [
        { label: '6000K Putih', price: 149000, original: 199000, stock: 14 },
        { label: '4300K Warm', price: 149000, original: 199000, stock: 12 }
      ],
      description: 'Lampu LED Philips H4 dengan cahaya terang dan konsumsi daya rendah. Pemasangan plug-and-play, tanpa modifikasi. Dilengkapi pendingin aluminium agar awet dan tahan panas.',
      specs: [
        ['Tipe', 'H4 LED'],
        ['Suhu warna', '4300K / 6000K'],
        ['Daya', 'Hemat energi'],
        ['Pemasangan', 'Plug & play'],
        ['Garansi', 'Original Philips']
      ],
      tags: ['Original', 'Plug and play', 'Cahaya terang']
    },
    {
      id: 'ot-12',
      image: 'assets/img/products/ot-12.jpg',
      name: 'Jasa Servis Ringan + Cuci — Booking Bengkel',
      shop: 'bengkel',
      group: 'otomotif',
      type: 'jasa',
      rating: 4.9,
      sold: 3400,
      stock: 99,
      badge: 'Booking',
      freeShipping: false,
      flash: false,
      variantLabel: 'Kendaraan',
      variants: [
        { label: 'Motor', price: 55000, original: 80000, stock: 60 },
        { label: 'Mobil', price: 95000, original: 130000, stock: 39 }
      ],
      description: 'Paket servis ringan di Bengkel Mamak: cek oli, cek rem, setel rantai, cek tekanan angin, dan cuci kendaraan. Booking jadwal via chat setelah checkout. Berlaku di workshop Medan.',
      specs: [
        ['Lokasi', 'Workshop Medan'],
        ['Durasi', '±45–60 menit'],
        ['Termasuk', 'Cek 10 titik + cuci'],
        ['Booking', 'Chat penjual setelah bayar'],
        ['Berlaku', 'Senin–Sabtu, 08.00–17.00']
      ],
      tags: ['Booking', 'Cek 10 titik', 'Termasuk cuci']
    }
  ];

  /* Ulasan contoh, dibuat deterministik dari id produk */
  const reviewNames = [
    'Ayu Lestari', 'Rizky Pratama', 'Dewi Anggraini', 'Bagas Saputra', 'Sinta Maharani',
    'Fajar Nugroho', 'Nadia Ramadhani', 'Yoga Hartono', 'Putri Wulandari', 'Andi Kurniawan',
    'Melati Sari', 'Dimas Prasetyo'
  ];

  const reviewPool = {
    flower: [
      { rating: 5, text: 'Bunganya cantik banget, fresh, dan wanginya masih kuat pas sampai. Wrapping rapi sesuai foto. Floristnya juga fast response waktu ditanya-tanya. Pasti repeat order!' },
      { rating: 5, text: 'Dikirim tepat waktu buat anniversary. Pacar langsung meleleh lihatnya. Kartu ucapannya ditulis tangan, jadi lebih personal. Recommended seller.' },
      { rating: 4, text: 'Suka sama rangkaiannya, packaging aman. Cuma pengiriman agak telat 20 menit dari estimasi. Overall tetap puas dan bakal beli lagi.' },
      { rating: 5, text: 'Udah langganan di sini. Kualitas bunga konsisten bagus, harga masuk akal. Kemarin minta custom warna pink dan hasilnya melebihi ekspektasi.' },
      { rating: 5, text: 'Beli buat hadiah wisuda sahabat, dia sampai nangis senang. Bunga keringnya estetik dan tahan lama. Packing tebal jadi aman.' },
      { rating: 4, text: 'Hasilnya bagus dan sesuai deskripsi. Awalnya ragu beli online, ternyata aman. Bunga sedikit berbeda tone dari foto tapi tetap cantik.' }
    ],
    auto: [
      { rating: 5, text: 'Barang original, segel utuh, dan dikemas super rapi pakai bubble wrap tebal. Sudah dicoba dan performanya mantap. Penjual fast response.' },
      { rating: 5, text: 'Pengiriman cepat, sampai H+1. Harga jauh lebih murah dibanding toko offline. Sudah saya pasang dan works perfectly. Makasih bang!' },
      { rating: 4, text: 'Produk sesuai, kualitas oke. Cuma box agak penyok dikit waktu sampai, tapi isinya aman. Ditambah packing lagi pasti lebih aman.' },
      { rating: 5, text: 'Langganan beli oli di sini. Selalu original dan cepat. Dikasih bonus lap juga. Mantap pokoknya, sukses terus.' },
      { rating: 5, text: 'Konsultasi dulu sebelum beli, dijawab detail dan nggak asal jual. Barang cocok buat motor saya. Pasang juga dibantu lewat video call.' },
      { rating: 4, text: 'Barang bagus dan ori. Pengiriman dari Medan ke luar kota butuh 3 hari, sesuai estimasi. Recommended untuk kebutuhan sparepart.' }
    ]
  };

  function hash(str) {
    let h = 0;
    for (let i = 0; i < str.length; i++) h = ((h << 5) - h + str.charCodeAt(i)) | 0;
    return Math.abs(h);
  }

  function formatDate(date) {
    return date.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
  }

  function generateReviews(product) {
    const pool = reviewPool[product.group === 'buket' ? 'flower' : 'auto'];
    const start = hash(product.id) % pool.length;
    const seed = hash(product.id + product.name);
    const count = 5;
    const now = Date.now();
    const out = [];
    for (let i = 0; i < count; i++) {
      const item = pool[(start + i) % pool.length];
      const variant = product.variants[(seed + i) % product.variants.length];
      out.push({
        id: product.id + '-r' + i,
        name: reviewNames[(seed + i * 3) % reviewNames.length],
        rating: item.rating,
        text: item.text,
        date: formatDate(new Date(now - (i * 5 + 2 + (seed % 7)) * 86400000)),
        variant: variant ? variant.label : '',
        helpful: 3 + ((seed + i * 7) % 16),
        reply: i === 1 ? 'Terima kasih banyak untuk ulasannya, Kak! Kami tunggu orderan berikutnya. 🌷' : null
      });
    }
    return out;
  }

  function findProduct(id) {
    return products.find(p => p.id === id) || null;
  }

  function findShop(id) {
    return shops.find(s => s.id === id) || null;
  }

  function shopProducts(shopId) {
    return products.filter(p => p.shop === shopId);
  }

  const flashProducts = products.filter(p => p.flash);

  window.NPXData = {
    shops,
    products,
    categories,
    flashProducts,
    findProduct,
    findShop,
    shopProducts,
    generateReviews,
    reviewPool
  };
})();
