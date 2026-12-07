export const SAMPLE_NOTES = [
  {
    id: 'ipa-fotosintesis',
    label: 'IPA — Fotosintesis',
    mapel: 'IPA',
    jenjang: 'SMP',
    judul: 'Fotosintesis pada Tumbuhan Hijau',
    ringkasSingkat: 'Proses tumbuhan hijau mengubah cahaya matahari, air, dan CO2 menjadi glukosa dan oksigen di kloroplas.',
    catatan: `Fotosintesis adalah proses tumbuhan hijau, alga, dan beberapa bakteri mengubah energi cahaya matahari menjadi energi kimia berupa glukosa. Proses ini terutama terjadi di organ daun, tepatnya di dalam organel sel bernama kloroplas yang mengandung pigmen hijau bernama klorofil. Klorofil berfungsi menyerap energi cahaya matahari, terutama pada spektrum cahaya merah dan biru.

Untuk melakukan fotosintesis, tumbuhan membutuhkan dua bahan baku utama, yaitu air (H2O) yang diserap oleh akar dari dalam tanah dan diangkut melalui pembuluh xilem, serta karbon dioksida (CO2) yang masuk melalui mulut daun atau stomata. Ketika cahaya matahari tersedia, air dan karbon dioksida bereaksi menghasilkan glukosa (C6H12O6) sebagai sumber makanan dan energi bagi tumbuhan, serta oksigen (O2) sebagai hasil sampingan yang dilepaskan ke udara.

Fotosintesis berlangsung dalam dua tahap utama, yaitu reaksi terang dan reaksi gelap (siklus Calvin). Reaksi terang terjadi di membran tilakoid di dalam kloroplas dan sangat bergantung pada cahaya matahari. Pada tahap ini, energi cahaya digunakan untuk memecah molekul air (fotolisis) sehingga menghasilkan oksigen, ATP, dan NADPH. Sementara itu, reaksi gelap terjadi di stroma kloroplas dan tidak memerlukan cahaya secara langsung, melainkan memanfaatkan ATP dan NADPH dari reaksi terang untuk mengubah karbon dioksida menjadi glukosa.

Laju fotosintesis dipengaruhi oleh beberapa faktor lingkungan, antara lain intensitas cahaya, kadar karbon dioksida di udara, ketersediaan air, serta suhu lingkungan. Jika suhu terlalu tinggi atau cahaya terlalu redup, kerja enzim fotosintesis melambat. Glukosa hasil fotosintesis kemudian diedarkan ke seluruh bagian tumbuhan melalui pembuluh floem untuk pertumbuhan, perbaikan sel, atau disimpan sebagai cadangan makanan dalam bentuk amilum (pati) pada umbi, buah, dan biji.`,
    tutorPresets: [
      {
        tanya: 'Apa bedanya xilem dan floem?',
        jawab: 'Xilem mengangkut air (H2O) dari akar ke daun sebagai bahan fotosintesis, sedangkan floem mengedarkan glukosa hasil fotosintesis dari daun ke seluruh tubuh tumbuhan.',
      },
      {
        tanya: 'Kenapa reaksi gelap tidak butuh cahaya langsung?',
        jawab: 'Karena reaksi gelap di stroma memakai energi kimia (ATP dan NADPH) yang sudah dibuat sebelumnya pada reaksi terang untuk mengubah CO2 menjadi glukosa.',
      },
    ],
    hasilNormal: {
      ringkasan: [
        '**Fotosintesis** adalah proses tumbuhan hijau mengubah energi cahaya matahari menjadi **glukosa** menggunakan air dan karbon dioksida di dalam **kloroplas**.',
        'Bahan baku berupa **air (H2O)** diserap akar lewat **xilem**, sedangkan **karbon dioksida (CO2)** masuk lewat **stomata**.',
        '**Reaksi terang** terjadi di **tilakoid** (memecah air dan menghasilkan **oksigen**, **ATP**, serta **NADPH**), sedangkan **reaksi gelap** terjadi di **stroma** untuk membentuk glukosa.',
        'Laju fotosintesis dipengaruhi oleh **intensitas cahaya**, **kadar CO2**, **ketersediaan air**, dan **suhu**.',
        'Glukosa hasil fotosintesis diedarkan oleh pembuluh **floem** ke seluruh tubuh tumbuhan dan dapat disimpan sebagai **amilum**.',
      ],
      kuis: [
        {
          tanya: 'Di bagian organel sel manakah proses fotosintesis terutama berlangsung?',
          opsi: ['Kloroplas', 'Mitokondria', 'Ribosom', 'Vakuola'],
          jawaban: 0,
          alasan: 'Catatan menjelaskan fotosintesis terutama terjadi di daun, tepatnya di dalam organel sel bernama kloroplas yang mengandung klorofil.',
        },
        {
          tanya: 'Pembuluh manakah yang bertugas mengangkut air dari akar menuju daun untuk fotosintesis?',
          opsi: ['Floem', 'Xilem', 'Stomata', 'Stroma'],
          jawaban: 1,
          alasan: 'Air (H2O) diserap akar dari tanah dan diangkut menuju daun melalui pembuluh xilem, sedangkan floem mengedarkan hasil fotosintesis.',
        },
        {
          tanya: 'Apa hasil utama dari pemecahan molekul air (fotolisis) pada reaksi terang?',
          opsi: [
            'Glukosa dan amilum',
            'Karbon dioksida dan air',
            'Oksigen, ATP, dan NADPH',
            'Klorofil dan enzim',
          ],
          jawaban: 2,
          alasan: 'Pada reaksi terang di membran tilakoid, energi cahaya memecah air (fotolisis) sehingga menghasilkan oksigen, ATP, dan NADPH.',
        },
        {
          tanya: 'Di manakah tempat terjadinya reaksi gelap (siklus Calvin)?',
          opsi: ['Membran tilakoid', 'Stroma kloroplas', 'Akar tumbuhan', 'Pembuluh floem'],
          jawaban: 1,
          alasan: 'Reaksi gelap berlangsung di stroma kloroplas dengan memanfaatkan ATP dan NADPH untuk mengubah CO2 menjadi glukosa.',
        },
        {
          tanya: 'Mengapa suhu yang terlalu tinggi dapat menurunkan laju fotosintesis?',
          opsi: [
            'Stomata menyerap terlalu banyak oksigen',
            'Kerja enzim fotosintesis menjadi melambat',
            'Pembuluh xilem berhenti mengalirkan glukosa',
            'Klorofil berubah menjadi amilum',
          ],
          jawaban: 1,
          alasan: 'Dalam catatan disebutkan bahwa jika suhu terlalu tinggi atau cahaya terlalu redup, kerja enzim fotosintesis akan melambat.',
        },
      ],
      flashcard: [
        {
          depan: 'Klorofil',
          belakang: 'Pigmen hijau di dalam kloroplas yang menyerap energi cahaya matahari (terutama spektrum merah dan biru).',
        },
        {
          depan: 'Stomata',
          belakang: 'Mulut daun tempat masuknya gas karbon dioksida (CO2) dan keluarnya oksigen.',
        },
        {
          depan: 'Xilem',
          belakang: 'Pembuluh pada tumbuhan yang mengangkut air (H2O) dari akar menuju daun.',
        },
        {
          depan: 'Floem',
          belakang: 'Pembuluh yang mengedarkan glukosa hasil fotosintesis ke seluruh bagian tumbuhan.',
        },
        {
          depan: 'Reaksi Terang',
          belakang: 'Tahap fotosintesis di membran tilakoid yang butuh cahaya untuk memecah air menjadi O2, ATP, dan NADPH.',
        },
        {
          depan: 'Reaksi Gelap (Siklus Calvin)',
          belakang: 'Tahap fotosintesis di stroma yang memakai ATP dan NADPH untuk mengubah CO2 menjadi glukosa.',
        },
        {
          depan: 'Amilum (Pati)',
          belakang: 'Bentuk cadangan makanan dari glukosa yang disimpan di umbi, buah, dan biji.',
        },
      ],
    },
    hasilSederhana: {
      ringkasan: [
        'Tumbuhan memasak makanannya sendiri lewat proses **fotosintesis** dengan bantuan **cahaya matahari**.',
        'Bahan masaknya adalah **air** dari akar dan **udara CO2** yang masuk lewat lubang kecil daun (**stomata**).',
        'Dapur tempat memasaknya adalah **kloroplas** yang punya zat warna hijau bernama **klorofil**.',
        'Masakan yang jadi berupa **gula (glukosa)** untuk tenaga tumbuhan dan **oksigen** yang kita hirup.',
      ],
      kuis: [
        {
          tanya: 'Zat hijau di daun yang bertugas menangkap sinar matahari disebut apa?',
          opsi: ['Klorofil', 'Amilum', 'Xilem', 'Stroma'],
          jawaban: 0,
          alasan: 'Klorofil adalah zat warna hijau di dalam daun yang tugasnya menangkap energi cahaya matahari.',
        },
        {
          tanya: 'Lewat bagian manakah udara karbon dioksida (CO2) masuk ke dalam daun?',
          opsi: ['Akar serabut', 'Stomata (mulut daun)', 'Batang kayu', 'Kulit buah'],
          jawaban: 1,
          alasan: 'Stomata adalah mulut daun yang menjadi pintu masuk gas karbon dioksida dari udara.',
        },
        {
          tanya: 'Apa nama saluran yang membawa air dari akar naik ke daun?',
          opsi: ['Floem', 'Stomata', 'Xilem', 'Tilakoid'],
          jawaban: 2,
          alasan: 'Pembuluh xilem seperti pipa air yang mengangkut air dari tanah lewat akar menuju daun.',
        },
        {
          tanya: 'Apa hasil sampingan fotosintesis yang dilepaskan tumbuhan ke udara?',
          opsi: ['Oksigen (O2)', 'Karbon dioksida (CO2)', 'Air tanah', 'Pati umbi'],
          jawaban: 0,
          alasan: 'Selain gula untuk tumbuhan itu sendiri, fotosintesis menghasilkan gas oksigen yang dilepaskan ke udara.',
        },
        {
          tanya: 'Jika disimpan di umbi atau buah, gula hasil fotosintesis berubah menjadi apa?',
          opsi: ['Stomata', 'Amilum (pati)', 'Xilem', 'Cahaya biru'],
          jawaban: 1,
          alasan: 'Gula glukosa bisa disimpan tumbuhan sebagai cadangan makanan berupa amilum atau pati.',
        },
      ],
      flashcard: [
        {
          depan: 'Fotosintesis',
          belakang: 'Cara tumbuhan memasak makanannya sendiri memakai cahaya matahari, air, dan udara CO2.',
        },
        {
          depan: 'Kloroplas',
          belakang: 'Bagian kecil di sel daun yang menjadi "dapur" tempat terjadinya fotosintesis.',
        },
        {
          depan: 'Klorofil',
          belakang: 'Pewarna hijau di daun yang menangkap sinar matahari.',
        },
        {
          depan: 'Stomata',
          belakang: 'Lubang kecil di daun untuk jalan keluar-masuknya udara.',
        },
        {
          depan: 'Xilem & Floem',
          belakang: 'Xilem mengantar air ke daun, sedangkan floem membagi-bagikan makanan ke seluruh tumbuhan.',
        },
        {
          depan: 'Amilum',
          belakang: 'Simpanan makanan tumbuhan di dalam buah, biji, atau umbi seperti kentang.',
        },
      ],
    },
  },
  {
    id: 'ips-pasar',
    label: 'IPS — Permintaan & Penawaran',
    mapel: 'IPS',
    jenjang: 'SMP',
    judul: 'Hukum Permintaan, Penawaran, dan Harga Pasar',
    ringkasSingkat: 'Hubungan harga dengan keinginan membeli, kesediaan menjual, serta titik keseimbangan pasar.',
    catatan: `Dalam ilmu ekonomi, permintaan adalah jumlah barang atau jasa yang ingin dan mampu dibeli oleh konsumen pada berbagai tingkat harga dan waktu tertentu. Hukum permintaan menyatakan bahwa apabila harga suatu barang naik, maka jumlah barang yang diminta akan turun, dan sebaliknya jika harga turun, jumlah barang yang diminta akan naik, dengan asumsi faktor lain tetap (ceteris paribus). Faktor yang memengaruhi permintaan antara lain pendapatan konsumen, selera masyarakat, harga barang pengganti (substitusi), serta perkiraan harga di masa depan.

Sementara itu, penawaran adalah jumlah barang atau jasa yang tersedia dan bersedia dijual oleh produsen pada tingkat harga tertentu. Hukum penawaran berbanding lurus dengan harga: semakin tinggi harga suatu barang, semakin banyak jumlah barang yang ditawarkan produsen untuk memperoleh keuntungan lebih besar. Penawaran dipengaruhi oleh biaya produksi, kemajuan teknologi, jumlah produsen di pasar, serta pajak dan subsidi dari pemerintah.

Pertemuan antara kurva permintaan pembeli dan kurva penawaran penjual menghasilkan harga keseimbangan atau harga pasar (equilibrium). Pada titik keseimbangan, jumlah barang yang diminta sama persis dengan jumlah barang yang ditawarkan sehingga tidak terjadi kelebihan barang maupun kelangkaan. Jika harga pasar ditetapkan terlalu tinggi di atas titik keseimbangan, terjadilah kelebihan penawaran (surplus) karena banyak penjual menawarkan barang tetapi sedikit pembeli yang mau membeli.`,
    tutorPresets: [
      {
        tanya: 'Apa maksud ceteris paribus?',
        jawab: 'Ceteris paribus berarti faktor-faktor lain selain harga (seperti pendapatan atau selera) dianggap tetap tidak berubah saat kita melihat pengaruh harga terhadap permintaan.',
      },
      {
        tanya: 'Kenapa harga terlalu tinggi bikin surplus?',
        jawab: 'Karena penjual semangat menawarkan banyak barang saat harga mahal, tetapi hanya sedikit pembeli yang mampu atau mau membelinya sehingga barang menumpuk.',
      },
    ],
    hasilNormal: {
      ringkasan: [
        '**Permintaan** adalah jumlah barang yang ingin dan mampu dibeli konsumen, yang bergerak berlawanan arah dengan harga (**hukum permintaan**).',
        '**Penawaran** adalah kesediaan produsen menjual barang, yang bergerak searah dengan harga (**hukum penawaran**).',
        'Asumsi bahwa faktor lain di luar harga dianggap tetap disebut **ceteris paribus**.',
        '**Harga keseimbangan** tercapai saat jumlah barang yang diminta sama dengan jumlah barang yang ditawarkan.',
        'Jika harga berada di atas titik keseimbangan, pasar mengalami **kelebihan penawaran (surplus)**.',
      ],
      kuis: [
        {
          tanya: 'Menurut hukum permintaan, apa yang terjadi ketika harga suatu barang turun (ceteris paribus)?',
          opsi: [
            'Jumlah barang yang diminta meningkat',
            'Jumlah barang yang diminta ikut turun',
            'Produsen menambah pajak penjualan',
            'Teknologi produksi berhenti berkembang',
          ],
          jawaban: 0,
          alasan: 'Hukum permintaan menyatakan harga dan jumlah barang yang diminta berbanding terbalik: harga turun membuat permintaan naik.',
        },
        {
          tanya: 'Apa arti istilah ceteris paribus dalam hukum ekonomi?',
          opsi: [
            'Harga barang selalu naik tiap tahun',
            'Semua produsen menjual barang yang sama',
            'Faktor-faktor lain selain harga dianggap tetap',
            'Pembeli tidak memiliki pendapatan tetap',
          ],
          jawaban: 2,
          alasan: 'Catatan mendefinisikan ceteris paribus sebagai asumsi bahwa faktor lain selain harga dianggap tetap.',
        },
        {
          tanya: 'Manakah faktor yang memengaruhi sisi penawaran oleh produsen?',
          opsi: [
            'Selera masyarakat dan pendapatan pembeli',
            'Biaya produksi dan kemajuan teknologi',
            'Harga barang substitusi bagi konsumen',
            'Jumlah anggota keluarga konsumen',
          ],
          jawaban: 1,
          alasan: 'Penawaran dipengaruhi biaya produksi, kemajuan teknologi, jumlah produsen, serta pajak dan subsidi pemerintah.',
        },
        {
          tanya: 'Kapan harga keseimbangan (harga pasar) terjadi?',
          opsi: [
            'Saat pemerintah melarang penjualan barang',
            'Saat jumlah permintaan lebih besar daripada penawaran',
            'Saat jumlah barang yang diminta sama dengan yang ditawarkan',
            'Saat semua barang habis terjual dengan harga tertinggi',
          ],
          jawaban: 2,
          alasan: 'Harga keseimbangan tercapai ketika jumlah barang yang diminta pembeli sama persis dengan yang ditawarkan penjual.',
        },
        {
          tanya: 'Apa akibatnya jika harga barang ditetapkan terlalu tinggi di atas harga keseimbangan?',
          opsi: [
            'Terjadi kelangkaan barang di pasar',
            'Terjadi kelebihan penawaran (surplus)',
            'Semua konsumen langsung membeli lebih banyak',
            'Biaya produksi otomatis menjadi nol',
          ],
          jawaban: 1,
          alasan: 'Harga di atas titik keseimbangan membuat penjual menawarkan banyak barang sementara pembeli sedikit, sehingga terjadi surplus.',
        },
      ],
      flashcard: [
        {
          depan: 'Permintaan',
          belakang: 'Jumlah barang atau jasa yang ingin dan mampu dibeli konsumen pada berbagai tingkat harga.',
        },
        {
          depan: 'Hukum Permintaan',
          belakang: 'Jika harga naik maka jumlah diminta turun; jika harga turun maka jumlah diminta naik (ceteris paribus).',
        },
        {
          depan: 'Penawaran',
          belakang: 'Jumlah barang atau jasa yang bersedia dijual produsen pada tingkat harga tertentu.',
        },
        {
          depan: 'Hukum Penawaran',
          belakang: 'Berbanding lurus: makin tinggi harga barang, makin banyak jumlah yang ditawarkan produsen.',
        },
        {
          depan: 'Ceteris Paribus',
          belakang: 'Asumsi dalam analisis ekonomi bahwa faktor-faktor lain di luar harga dianggap tidak berubah.',
        },
        {
          depan: 'Harga Keseimbangan (Equilibrium)',
          belakang: 'Titik harga saat jumlah permintaan pembeli sama dengan jumlah penawaran penjual.',
        },
        {
          depan: 'Surplus Penawaran',
          belakang: 'Kondisi kelebihan barang di pasar karena harga berada di atas titik keseimbangan.',
        },
      ],
    },
    hasilSederhana: {
      ringkasan: [
        '**Permintaan** itu keinginan dan kemampuan kita membeli barang: kalau harga murah, pembeli makin ramai.',
        '**Penawaran** itu barang yang dijual pedagang: kalau harga mahal, penjual makin semangat menjual banyak.',
        '**Harga pasar** terjadi saat harga yang dimaui pembeli cocok dengan harga yang dimaui penjual.',
        'Kalau harga kemahalan, barang jadi menumpuk tidak laku (**surplus**).',
      ],
      kuis: [
        {
          tanya: 'Kalau harga es krim turun jadi lebih murah, biasanya apa yang dilakukan pembeli?',
          opsi: [
            'Membeli lebih banyak es krim',
            'Berhenti membeli es krim selamanya',
            'Membuat pabrik es krim sendiri',
            'Menjual kembali es krim ke toko',
          ],
          jawaban: 0,
          alasan: 'Saat harga turun, lebih banyak orang ingin dan sanggup membeli barang tersebut.',
        },
        {
          tanya: 'Siapakah pihak yang menentukan sisi penawaran di pasar?',
          opsi: ['Penjual atau produsen', 'Pembeli anak-anak', 'Pengawas jalan raya', 'Penonton televisi'],
          jawaban: 0,
          alasan: 'Penawaran berasal dari penjual atau produsen yang menyediakan barang untuk dijual.',
        },
        {
          tanya: 'Apa yang dimaksud dengan harga keseimbangan?',
          opsi: [
            'Harga yang disepakati saat jumlah barang yang mau dibeli dan dijual sama',
            'Harga paling mahal di seluruh toko',
            'Harga barang yang sudah kedaluwarsa',
            'Harga gratis tanpa membayar',
          ],
          jawaban: 0,
          alasan: 'Harga keseimbangan adalah titik pas ketika keinginan pembeli dan penjual bertemu sama rata.',
        },
        {
          tanya: 'Jika mesin pabrik makin canggih dan murah, bagaimana pengaruhnya ke penawaran barang?',
          opsi: [
            'Barang yang bisa dijual makin banyak',
            'Barang langsung menghilang dari pasar',
            'Pembeli tidak boleh datang ke pasar',
            'Semua toko harus tutup',
          ],
          jawaban: 0,
          alasan: 'Kemajuan teknologi membantu produsen membuat dan menawarkan lebih banyak barang.',
        },
        {
          tanya: 'Apa yang terjadi kalau toko memasang harga terlalu mahal di atas harga pasar?',
          opsi: [
            'Barang menumpuk karena sedikit yang mau beli',
            'Semua barang langsung ludes dalam semenit',
            'Toko kekurangan barang untuk dipajang',
            'Pembeli berebut membeli dua kali lipat',
          ],
          jawaban: 0,
          alasan: 'Harga yang terlalu tinggi membuat pembeli mundur sehingga barang penjual tersisa banyak (surplus).',
        },
      ],
      flashcard: [
        {
          depan: 'Permintaan',
          belakang: 'Banyaknya barang yang ingin dan sanggup dibeli oleh pembeli.',
        },
        {
          depan: 'Penawaran',
          belakang: 'Banyaknya barang yang siap dijual oleh pedagang.',
        },
        {
          depan: 'Harga Pasar',
          belakang: 'Harga pas yang disepakati pembeli dan penjual sehingga barang habis dengan wajar.',
        },
        {
          depan: 'Barang Pengganti',
          belakang: 'Barang lain yang fungsinya mirip dan bisa dipilih saat barang utama mahal.',
        },
        {
          depan: 'Ceteris Paribus',
          belakang: 'Anggapan bahwa keadaan lain selain harga tidak berubah.',
        },
        {
          depan: 'Surplus',
          belakang: 'Barang dagangan berlebih dan menumpuk karena harganya kemahalan.',
        },
      ],
    },
  },
  {
    id: 'bindo-eksplanasi',
    label: 'B. Indonesia — Teks Eksplanasi',
    mapel: 'Bahasa Indonesia',
    jenjang: 'SMA',
    judul: 'Struktur dan Kaidah Teks Eksplanasi',
    ringkasSingkat: 'Memahami struktur pernyataan umum, deretan penjelas, interpretasi, serta konjungsi kausalitas.',
    catatan: `Teks eksplanasi adalah teks yang menjelaskan proses terjadinya suatu fenomena alam, sosial, budaya, atau ilmu pengetahuan secara runtut berdasarkan hubungan sebab akibat. Tujuan utama teks eksplanasi adalah memberikan pemahaman yang objektif dan faktual kepada pembaca mengenai bagaimana dan mengapa suatu peristiwa bisa terjadi. Berbeda dengan teks prosedur yang berisi langkah melakukan sesuatu, teks eksplanasi hanya memaparkan proses berlangsungnya sebuah kejadian nyata.

Struktur teks eksplanasi terdiri atas tiga bagian utama. Bagian pertama adalah pernyataan umum yang berisi gambaran awal atau definisi fenomena yang akan dibahas. Bagian kedua adalah deretan penjelas (urutan sebab akibat) yang merinci tahapan proses terjadinya fenomena secara kronologis dan logis. Bagian ketiga adalah interpretasi atau penutup yang bersifat opsional, berisi kesimpulan singkat atau pandangan penulis terhadap fenomena tersebut tanpa mengubah fakta ilmiahnya.

Dari segi kaidah kebahasaan, teks eksplanasi banyak menggunakan konjungsi kausalitas seperti karena, sebab, oleh karena itu, dan sehingga, serta konjungsi kronologis seperti kemudian, lalu, dan setelah itu. Selain itu, teks ini memakai istilah teknis sesuai topik yang dibahas, kata kerja pasif seperti disebabkan oleh atau terbentuk dari, dan kalimat fakta yang didukung data agar penjelasannya dapat dipercaya.`,
    tutorPresets: [
      {
        tanya: 'Apa bedanya teks eksplanasi dan teks prosedur?',
        jawab: 'Teks prosedur memberi langkah instruksi agar pembaca melakukan sesuatu, sedangkan teks eksplanasi memaparkan proses nyata mengapa dan bagaimana suatu fenomena terjadi.',
      },
      {
        tanya: 'Apakah bagian interpretasi harus selalu ada?',
        jawab: 'Tidak, bagian interpretasi bersifat opsional sebagai kesimpulan singkat penulis tanpa mengubah fakta ilmiahnya.',
      },
    ],
    hasilNormal: {
      ringkasan: [
        '**Teks eksplanasi** memaparkan proses terjadinya fenomena alam, sosial, atau ilmiah secara objektif berdasarkan hubungan **sebab akibat**.',
        'Tiga strukturnya terdiri atas **pernyataan umum**, **deretan penjelas** (urutan proses), dan **interpretasi** yang bersifat opsional.',
        'Kaidah bahasanya memakai **konjungsi kausalitas** (sebab, karena, sehingga) dan **konjungsi kronologis** (lalu, kemudian).',
        'Ciri khas lainnya adalah penggunaan **istilah teknis**, **kata kerja pasif**, serta kalimat **fakta** yang dapat dipercaya.',
      ],
      kuis: [
        {
          tanya: 'Apa tujuan utama penulisan teks eksplanasi?',
          opsi: [
            'Memberikan langkah-langkah membuat sesuatu',
            'Menjelaskan bagaimana dan mengapa suatu fenomena nyata terjadi',
            'Memengaruhi pembaca agar membeli suatu produk',
            'Menghibur pembaca lewat cerita fiksi imajinatif',
          ],
          jawaban: 1,
          alasan: 'Teks eksplanasi bertujuan memberi pemahaman objektif tentang bagaimana dan mengapa sebuah fenomena nyata terjadi.',
        },
        {
          tanya: 'Bagian struktur teks eksplanasi yang merinci urutan proses sebab akibat disebut apa?',
          opsi: [
            'Pernyataan umum',
            'Deretan penjelas',
            'Orientasi tokoh',
            'Koda penutup',
          ],
          jawaban: 1,
          alasan: 'Deretan penjelas berada di bagian kedua untuk merinci tahapan terjadinya fenomena secara kronologis dan logis.',
        },
        {
          tanya: 'Manakah yang merupakan sifat bagian interpretasi dalam teks eksplanasi?',
          opsi: [
            'Wajib berisi dialog antar tokoh',
            'Bersifat opsional dan berisi kesimpulan singkat',
            'Selalu diletakkan di paragraf paling awal',
            'Mengubah fakta ilmiah menjadi opini bebas',
          ],
          jawaban: 1,
          alasan: 'Catatan menyebutkan bagian interpretasi atau penutup bersifat opsional dan merangkum kesimpulan tanpa mengubah fakta.',
        },
        {
          tanya: 'Manakah contoh konjungsi kausalitas yang lazim muncul di teks eksplanasi?',
          opsi: [
            'Kemudian dan setelah itu',
            'Karena dan oleh karena itu',
            'Tetapi dan melainkan',
            'Atau dan maupun',
          ],
          jawaban: 1,
          alasan: 'Konjungsi kausalitas menunjukkan sebab akibat, seperti karena, sebab, oleh karena itu, dan sehingga.',
        },
        {
          tanya: 'Mengapa teks eksplanasi berbeda dengan teks prosedur?',
          opsi: [
            'Teks eksplanasi tidak memakai fakta sama sekali',
            'Teks eksplanasi memaparkan proses kejadian nyata, bukan instruksi melakukan sesuatu',
            'Teks eksplanasi hanya membahas masalah keuangan',
            'Teks eksplanasi tidak boleh menggunakan istilah teknis',
          ],
          jawaban: 1,
          alasan: 'Teks prosedur berisi langkah melakukan sesuatu, sedangkan teks eksplanasi memaparkan berlangsungnya kejadian nyata.',
        },
      ],
      flashcard: [
        {
          depan: 'Teks Eksplanasi',
          belakang: 'Teks faktual yang menjelaskan proses terjadinya fenomena alam, sosial, atau ilmiah secara sebab akibat.',
        },
        {
          depan: 'Pernyataan Umum',
          belakang: 'Bagian pembuka teks eksplanasi yang memuat gambaran awal atau definisi fenomena.',
        },
        {
          depan: 'Deretan Penjelas',
          belakang: 'Bagian inti yang merinci urutan tahapan proses sebab akibat secara kronologis dan logis.',
        },
        {
          depan: 'Interpretasi',
          belakang: 'Bagian penutup opsional berisi kesimpulan atau ulasan singkat penulis terhadap fenomena.',
        },
        {
          depan: 'Konjungsi Kausalitas',
          belakang: 'Kata hubung penanda sebab akibat, misalnya karena, sebab, sehingga, dan oleh karena itu.',
        },
        {
          depan: 'Konjungsi Kronologis',
          belakang: 'Kata hubung penanda urutan waktu atau proses, misalnya lalu, kemudian, dan setelah itu.',
        },
      ],
    },
    hasilSederhana: {
      ringkasan: [
        '**Teks eksplanasi** adalah tulisan yang menceritakan **mengapa dan bagaimana** sesuatu terjadi di dunia nyata, seperti hujan atau gempa.',
        'Susunannya ada tiga: **pembukaan** (kenalan topik), **isi penjelasan** (urutan sebab akibat), dan **penutup** (kesimpulan singkat).',
        'Teks ini sering memakai kata penghubung sebab-akibat seperti **karena** dan kata urutan waktu seperti **lalu**.',
        'Semua isinya berdasarkan **fakta** nyata, bukan karangan atau perintah melakukan sesuatu.',
      ],
      kuis: [
        {
          tanya: 'Topik seperti apa yang cocok ditulis menjadi teks eksplanasi?',
          opsi: [
            'Proses terjadinya pelangi atau banjir',
            'Resep cara menggoreng nasi',
            'Dongeng kancil mencuri timun',
            'Iklan jualan sepatu baru',
          ],
          jawaban: 0,
          alasan: 'Teks eksplanasi menjelaskan kejadian nyata seperti fenomena alam (pelangi, banjir) atau peristiwa sosial.',
        },
        {
          tanya: 'Apa isi bagian pertama (pernyataan umum) dalam teks eksplanasi?',
          opsi: [
            'Pengenalan atau arti dari peristiwa yang dibahas',
            'Daftar belanja bahan makanan',
            'Ucapan terima kasih ke pembaca',
            'Akhir cerita yang menegangkan',
          ],
          jawaban: 0,
          alasan: 'Pernyataan umum membuka tulisan dengan mengenalkan apa peristiwa yang akan dijelaskan.',
        },
        {
          tanya: 'Kata penghubung "sehingga" dan "karena" digunakan untuk menunjukkan apa?',
          opsi: [
            'Hubungan sebab dan akibat',
            'Perbandingan warna benda',
            'Nama tempat dan kota',
            'Jumlah halaman buku',
          ],
          jawaban: 0,
          alasan: 'Kata karena dan sehingga menghubungkan alasan terjadinya sesuatu (sebab) dan dampaknya (akibat).',
        },
        {
          tanya: 'Apakah bagian penutup (interpretasi) wajib selalu ada di teks eksplanasi?',
          opsi: [
            'Tidak wajib (opsional)',
            'Harus minimal sepuluh paragraf',
            'Wajib berisi teka-teki silang',
            'Harus diletakkan di judul',
          ],
          jawaban: 0,
          alasan: 'Bagian interpretasi boleh ada dan boleh tidak, tergantung kebutuhan penulis merangkum kesimpulan.',
        },
        {
          tanya: 'Mengapa teks eksplanasi harus memakai kalimat fakta?',
          opsi: [
            'Agar penjelasan proses kejadian bisa dipercaya',
            'Agar pembaca tertawa terbahak-bahak',
            'Supaya tulisannya menjadi buku dongeng',
            'Agar pembaca mau membeli barang',
          ],
          jawaban: 0,
          alasan: 'Karena menjelaskan kejadian nyata secara ilmiah, teks eksplanasi memakai fakta yang benar-benar terjadi.',
        },
      ],
      flashcard: [
        {
          depan: 'Teks Eksplanasi',
          belakang: 'Tulisan nyata yang menjelaskan bagaimana dan mengapa sebuah peristiwa bisa terjadi.',
        },
        {
          depan: 'Pernyataan Umum',
          belakang: 'Paragraf pembuka yang mengenalkan topik peristiwa yang akan diceritakan.',
        },
        {
          depan: 'Deretan Penjelas',
          belakang: 'Bagian utama yang menjelaskan urutan kejadian langkah demi langkah beserta sebab akibatnya.',
        },
        {
          depan: 'Interpretasi',
          belakang: 'Kesimpulan singkat di akhir tulisan (boleh ditulis, boleh tidak).',
        },
        {
          depan: 'Kata Sebab Akibat',
          belakang: 'Kata penghubung seperti karena, sebab, dan sehingga.',
        },
        {
          depan: 'Kalimat Fakta',
          belakang: 'Kalimat yang berisi hal benar-benar terjadi dan bisa dibuktikan.',
        },
      ],
    },
  },
  {
    id: 'matematika-pythagoras',
    label: 'Matematika — Pythagoras',
    mapel: 'Matematika',
    jenjang: 'SMP',
    judul: 'Teorema Pythagoras & Tripel Pythagoras',
    ringkasSingkat: 'Rumus sisi miring segitiga siku-siku (a² + b² = c²) dan cara mengenali jenis segitiga.',
    catatan: `Teorema Pythagoras berlaku khusus pada segitiga siku-siku, yaitu segitiga yang memiliki satu sudut sebesar 90 derajat. Dalam segitiga siku-siku, dua sisi yang membentuk sudut siku-siku disebut sisi penyiku (a dan b), sedangkan sisi terpanjang yang berada tepat di hadapan sudut siku-siku disebut hipotenusa atau sisi miring (c). Bunyi Teorema Pythagoras adalah kuadrat panjang sisi miring sama dengan jumlah kuadrat panjang kedua sisi penyikunya, yang ditulis dengan rumus c^2 = a^2 + b^2.

Dengan rumus tersebut, kita dapat mencari panjang salah satu sisi jika dua sisi lainnya diketahui. Untuk mencari sisi miring c, kita menjumlahkan a^2 + b^2 lalu mengambil akar kuadratnya. Sebaliknya, jika yang dicari adalah sisi penyiku a atau b, kita mengurangkan kuadrat sisi miring dengan kuadrat sisi penyiku yang diketahui (a^2 = c^2 - b^2). Teorema ini juga membantu menentukan jenis segitiga: jika c^2 = a^2 + b^2 maka segitiga siku-siku; jika c^2 < a^2 + b^2 maka segitiga lancip; dan jika c^2 > a^2 + b^2 maka segitiga tumpul.

Tiga bilangan bulat positif yang memenuhi rumus Pythagoras disebut tripel Pythagoras. Contoh tripel Pythagoras yang paling sering keluar di ujian antara lain (3, 4, 5), (5, 12, 13), (7, 24, 25), dan (8, 15, 17), beserta seluruh kelipatannya seperti (6, 8, 10) atau (10, 24, 26). Dalam kehidupan sehari-hari, Teorema Pythagoras dipakai untuk menghitung tinggi dinding yang dicapai tangga bersandar, jarak terpendek lintasan diagonal lapangan, serta kemiringan atap rumah.`,
    tutorPresets: [
      {
        tanya: 'Bagaimana cara tahu mana yang sisi miring (c)?',
        jawab: 'Sisi miring (hipotenusa) selalu merupakan sisi terpanjang pada segitiga siku-siku dan letaknya tepat berhadapan dengan sudut siku-siku 90 derajat.',
      },
      {
        tanya: 'Apa gunanya menghafal tripel Pythagoras?',
        jawab: 'Dengan menghafal pasangan dasar seperti (3, 4, 5) dan (5, 12, 13) beserta kelipatannya, kita bisa menjawab soal lebih cepat tanpa menghitung akar berulang kali.',
      },
    ],
    hasilNormal: {
      ringkasan: [
        '**Teorema Pythagoras** berlaku pada **segitiga siku-siku** dengan rumus **c^2 = a^2 + b^2**, di mana c adalah **hipotenusa**.',
        'Untuk mencari sisi penyiku, kuadrat sisi miring dikurangi kuadrat sisi penyiku lain (**a^2 = c^2 - b^2**).',
        'Perbandingan kuadrat sisi terpanjang c menentukan jenis segitiga: **siku-siku** (=), **lancip** (<), atau **tumpul** (>).',
        '**Tripel Pythagoras** adalah tiga bilangan bulat positif yang memenuhi rumus tersebut, seperti **(3, 4, 5)** dan **(5, 12, 13)**.',
      ],
      kuis: [
        {
          tanya: 'Di manakah letak hipotenusa (sisi miring c) pada sebuah segitiga siku-siku?',
          opsi: [
            'Selalu berhadapan dengan sudut 90 derajat dan paling panjang',
            'Selalu menjadi alas segitiga yang paling pendek',
            'Berada di antara dua sudut lancip yang sama besar',
            'Menghubungkan titik tengah kedua sisi penyiku',
          ],
          jawaban: 0,
          alasan: 'Catatan menjelaskan hipotenusa adalah sisi terpanjang yang berada tepat di hadapan sudut siku-siku (90 derajat).',
        },
        {
          tanya: 'Sebuah segitiga memiliki sisi 6 cm, 8 cm, dan 10 cm. Segitiga apakah itu?',
          opsi: [
            'Segitiga siku-siku',
            'Segitiga tumpul',
            'Segitiga sama sisi',
            'Segitiga lancip sembarang',
          ],
          jawaban: 0,
          alasan: 'Pasangan (6, 8, 10) adalah kelipatan 2 dari tripel Pythagoras (3, 4, 5) karena 10^2 = 6^2 + 8^2 (100 = 36 + 64).',
        },
        {
          tanya: 'Jika c^2 > a^2 + b^2 dengan c adalah sisi terpanjang, jenis segitiganya adalah?',
          opsi: ['Segitiga siku-siku', 'Segitiga lancip', 'Segitiga tumpul', 'Segitiga sama kaki'],
          jawaban: 2,
          alasan: 'Dalam catatan disebutkan jika kuadrat sisi terpanjang lebih besar daripada jumlah kuadrat dua sisi lain, segitiganya adalah segitiga tumpul.',
        },
        {
          tanya: 'Manakah rumus yang tepat untuk mencari panjang sisi penyiku a jika sisi miring c dan penyiku b diketahui?',
          opsi: ['a^2 = c^2 + b^2', 'a^2 = c^2 - b^2', 'a^2 = b^2 - c^2', 'a = c + b'],
          jawaban: 1,
          alasan: 'Untuk mencari salah satu sisi penyiku, kuadrat sisi miring dikurangi kuadrat sisi penyiku lainnya (a^2 = c^2 - b^2).',
        },
        {
          tanya: 'Manakah kelompok bilangan berikut yang merupakan tripel Pythagoras?',
          opsi: ['(4, 5, 6)', '(5, 12, 13)', '(6, 9, 12)', '(7, 10, 14)'],
          jawaban: 1,
          alasan: 'Pada (5, 12, 13), berlaku 5^2 + 12^2 = 25 + 144 = 169 = 13^2, sesuai contoh tripel Pythagoras dalam catatan.',
        },
      ],
      flashcard: [
        {
          depan: 'Hipotenusa',
          belakang: 'Sisi miring atau sisi terpanjang pada segitiga siku-siku yang berada di depan sudut 90 derajat.',
        },
        {
          depan: 'Rumus Pythagoras',
          belakang: 'c^2 = a^2 + b^2, kuadrat sisi miring sama dengan jumlah kuadrat kedua sisi penyikunya.',
        },
        {
          depan: 'Segitiga Lancip',
          belakang: 'Terjadi apabila kuadrat sisi terpanjang lebih kecil daripada jumlah kuadrat dua sisi lainnya (c^2 < a^2 + b^2).',
        },
        {
          depan: 'Segitiga Tumpul',
          belakang: 'Terjadi apabila kuadrat sisi terpanjang lebih besar daripada jumlah kuadrat dua sisi lainnya (c^2 > a^2 + b^2).',
        },
        {
          depan: 'Tripel Pythagoras',
          belakang: 'Tiga bilangan bulat positif yang memenuhi persamaan a^2 + b^2 = c^2, misalnya (3, 4, 5) dan (8, 15, 17).',
        },
        {
          depan: 'Sisi Penyiku',
          belakang: 'Dua sisi pendek pada segitiga siku-siku yang saling tegak lurus membentuk sudut 90 derajat.',
        },
      ],
    },
    hasilSederhana: {
      ringkasan: [
        '**Pythagoras** adalah rumus jitu untuk **segitiga siku-siku** (yang punya pojok tegak 90 derajat).',
        'Sisi miring yang paling panjang (**c**) bisa dicari dengan mengkuadratkan dua sisi tegak (**a** dan **b**) lalu dijumlahkan: **c^2 = a^2 + b^2**.',
        'Pasangan angka ajaib seperti **3, 4, 5** dan **5, 12, 13** selalu pas membentuk segitiga siku-siku.',
        'Rumus ini berguna untuk mengukur panjang tangga bersandar atau jalan pintas diagonal lapangan.',
      ],
      kuis: [
        {
          tanya: 'Rumus Pythagoras dipakai khusus untuk bangun datar apa?',
          opsi: ['Segitiga siku-siku', 'Lingkaran penuh', 'Segilima beraturan', 'Persegi tanpa sudut'],
          jawaban: 0,
          alasan: 'Teorema Pythagoras hanya berlaku pada segitiga yang memiliki satu sudut siku-siku 90 derajat.',
        },
        {
          tanya: 'Sisi mana yang selalu paling panjang di segitiga siku-siku?',
          opsi: ['Sisi miring (hipotenusa)', 'Sisi alas yang paling pendek', 'Sisi di sebelah kiri saja', 'Semua sisinya sama panjang'],
          jawaban: 0,
          alasan: 'Sisi miring atau hipotenusa di depan sudut siku-siku selalu lebih panjang dari dua sisi lainnya.',
        },
        {
          tanya: 'Jika sisi tegak segitiga adalah 3 cm dan 4 cm, berapakah panjang sisi miringnya?',
          opsi: ['5 cm', '7 cm', '12 cm', '1 cm'],
          jawaban: 0,
          alasan: '3, 4, 5 adalah tripel Pythagoras paling terkenal karena 3^2 + 4^2 = 9 + 16 = 25 = 5^2.',
        },
        {
          tanya: 'Kalau kita sudah tahu sisi miringnya dan ingin mencari sisi tegak, operasi apa yang dipakai?',
          opsi: ['Pengurangan kuadrat', 'Perkalian semua sisi', 'Pembagian dua saja', 'Penjumlahan biasa tanpa kuadrat'],
          jawaban: 0,
          alasan: 'Untuk mencari sisi tegak, kuadrat sisi miring dikurangi kuadrat sisi tegak yang sudah diketahui.',
        },
        {
          tanya: 'Contoh kegiatan sehari-hari yang memakai rumus Pythagoras adalah?',
          opsi: [
            'Menghitung tinggi tembok yang dicapai tangga bersandar',
            'Menimbang berat buah di pasar',
            'Mengukur suhu air mendidih',
            'Menghitung jumlah halaman buku',
          ],
          jawaban: 0,
          alasan: 'Tangga yang bersandar ke tembok dan lantai membentuk segitiga siku-siku.',
        },
      ],
      flashcard: [
        {
          depan: 'Segitiga Siku-siku',
          belakang: 'Segitiga yang punya satu pojok tegak lurus 90 derajat.',
        },
        {
          depan: 'Hipotenusa',
          belakang: 'Nama keren untuk sisi miring paling panjang di segitiga siku-siku.',
        },
        {
          depan: 'Rumus Sisi Miring',
          belakang: 'c^2 = a^2 + b^2 (jumlah kuadrat dua sisi pendek sama dengan kuadrat sisi miring).',
        },
        {
          depan: 'Tripel 3-4-5',
          belakang: 'Pasangan angka sederhana yang selalu membentuk segitiga siku-siku.',
        },
        {
          depan: 'Tripel 5-12-13',
          belakang: 'Pasangan angka bulat lain yang juga membentuk segitiga siku-siku.',
        },
        {
          depan: 'Cari Sisi Pendek',
          belakang: 'Kurangi kuadrat sisi miring dengan kuadrat sisi pendek yang ada.',
        },
      ],
    },
  },
  {
    id: 'sejarah-proklamasi',
    label: 'Sejarah — Proklamasi 1945',
    mapel: 'Sejarah',
    jenjang: 'SMA',
    judul: 'Peristiwa Rengasdengklok & Proklamasi 17 Agustus 1945',
    ringkasSingkat: 'Kronologi kekalahan Jepang, peristiwa Rengasdengklok, penyusunan naskah di rumah Maeda, dan pembacaan Proklamasi.',
    catatan: `Menjelang Proklamasi Kemerdekaan Indonesia, Jepang mengalami kekalahan telak dalam Perang Dunia II setelah kota Hiroshima dan Nagasaki dijatuhi bom atom oleh Sekutu pada 6 dan 9 Agustus 1945. Pada 14 Agustus 1945, Jepang menyerah tanpa syarat kepada Sekutu sehingga terjadi kekosongan kekuasaan (vacuum of power) di Indonesia. Golongan muda seperti Wikana, Sukarni, dan Chaerul Saleh mendesak Soekarno dan Moh. Hatta agar segera memproklamasikan kemerdekaan tanpa menunggu janji dari Jepang (PPKI).

Karena perbedaan pendapat dengan golongan tua mengenai waktu proklamasi, pada dini hari 16 Agustus 1945 golongan muda membawa Soekarno dan Moh. Hatta ke Rengasdengklok, Karawang. Tujuannya adalah menjauhkan kedua tokoh tersebut dari pengaruh Jepang sekaligus meyakinkan mereka agar segera memproklamasikan kemerdekaan. Setelah Achmad Soebardjo memberi jaminan bahwa proklamasi akan dilaksanakan selambat-lambatnya pada 17 Agustus 1945, Soekarno dan Hatta kembali ke Jakarta pada malam harinya.

Malam tanggal 16 Agustus 1945, naskah Proklamasi dirumuskan di rumah Laksamana Tadashi Maeda di Jalan Imam Bonjol Nomor 1 Jakarta oleh Soekarno, Moh. Hatta, dan Achmad Soebardjo. Naskah yang ditulis tangan oleh Soekarno kemudian diketik oleh Sayuti Melik dengan beberapa perubahan redaksi, seperti kata "tempoh" menjadi "tempo" dan "wakil-wakil bangsa Indonesia" menjadi "Atas nama bangsa Indonesia". Akhirnya, pada Jumat 17 Agustus 1945 pukul 10.00 WIB di Jalan Pegangsaan Timur Nomor 56 Jakarta, Soekarno didampingi Moh. Hatta membacakan teks Proklamasi Kemerdekaan Indonesia, disusul pengibaran Sang Saka Merah Putih oleh Latief Hendraningrat dan Suhud.`,
    tutorPresets: [
      {
        tanya: 'Mengapa golongan muda membawa Soekarno-Hatta ke Rengasdengklok?',
        jawab: 'Untuk menjauhkan mereka dari pengaruh Jepang serta mendesak agar proklamasi kemerdekaan segera dilakukan atas kekuatan bangsa sendiri tanpa melalui PPKI bentukan Jepang.',
      },
      {
        tanya: 'Apa perubahan yang dilakukan Sayuti Melik saat mengetik teks Proklamasi?',
        jawab: 'Sayuti Melik mengubah kata "tempoh" menjadi "tempo", "wakil-wakil bangsa Indonesia" menjadi "Atas nama bangsa Indonesia", dan penulisan tanggal menjadi "Djakarta, hari 17 boelan 8 tahoen 05".',
      },
    ],
    hasilNormal: {
      ringkasan: [
        'Menyerahnya Jepang pada 14 Agustus 1945 menciptakan **kekosongan kekuasaan (vacuum of power)** di Indonesia.',
        'Pada **16 Agustus 1945**, golongan muda mengamankan Soekarno dan Hatta ke **Rengasdengklok** agar segera memproklamasikan kemerdekaan tanpa campur tangan Jepang.',
        'Naskah Proklamasi disusun di rumah **Laksamana Maeda** oleh Soekarno, Hatta, dan **Achmad Soebardjo**, lalu diketik oleh **Sayuti Melik**.',
        'Proklamasi dibacakan pada **17 Agustus 1945 pukul 10.00 WIB** di Jalan Pegangsaan Timur No. 56 Jakarta, disertai pengibaran bendera Merah Putih.',
      ],
      kuis: [
        {
          tanya: 'Apa kondisi politik yang terjadi di Indonesia setelah Jepang menyerah kepada Sekutu pada 14 Agustus 1945?',
          opsi: [
            'Vacuum of power (kekosongan kekuasaan)',
            'Pembentukan pemerintahan kolonial baru oleh Jepang',
            'Penyerahan langsung wilayah kepada PPKI oleh Sekutu',
            'Dimulainya Perang Dunia II di Asia Pasifik',
          ],
          jawaban: 0,
          alasan: 'Menyerahnya Jepang pada 14 Agustus 1945 menimbulkan kekosongan kekuasaan (vacuum of power) sebelum Sekutu tiba.',
        },
        {
          tanya: 'Apa tujuan utama golongan muda membawa Soekarno dan Moh. Hatta ke Rengasdengklok?',
          opsi: [
            'Mengadakan rapat resmi bersama perwira Jepang',
            'Menjauhkan keduanya dari pengaruh Jepang dan mendesak proklamasi segera',
            'Menunggu kedatangan pasukan Sekutu di Karawang',
            'Memindahkan ibu kota negara ke luar Jakarta',
          ],
          jawaban: 1,
          alasan: 'Golongan muda ingin menjauhkan Soekarno-Hatta dari pengaruh Jepang dan mendorong proklamasi secepatnya.',
        },
        {
          tanya: 'Siapakah tokoh golongan tua yang menjamin proklamasi akan dilaksanakan paling lambat 17 Agustus 1945 sehingga Soekarno-Hatta diizinkan kembali ke Jakarta?',
          opsi: ['Wikana', 'Achmad Soebardjo', 'Sayuti Melik', 'Latief Hendraningrat'],
          jawaban: 1,
          alasan: 'Achmad Soebardjo datang ke Rengasdengklok dan memberi jaminan bahwa proklamasi akan dilaksanakan selambat-lambatnya 17 Agustus 1945.',
        },
        {
          tanya: 'Di kediaman siapakah naskah Proklamasi Kemerdekaan Indonesia dirumuskan?',
          opsi: [
            'Rumah Soekarno di Pegangsaan Timur',
            'Rumah Laksamana Tadashi Maeda',
            'Rumah Moh. Hatta di Jakarta',
            'Gedung PPKI di Rengasdengklok',
          ],
          jawaban: 1,
          alasan: 'Naskah dirumuskan pada malam 16 Agustus 1945 di rumah Laksamana Tadashi Maeda di Jalan Imam Bonjol No. 1 Jakarta.',
        },
        {
          tanya: 'Siapakah yang mengetik naskah Proklamasi dengan mengubah redaksi "tempoh" menjadi "tempo"?',
          opsi: ['Suhud', 'Sukarni', 'Sayuti Melik', 'Chaerul Saleh'],
          jawaban: 2,
          alasan: 'Naskah tulisan tangan Soekarno diketik oleh Sayuti Melik disertai beberapa perubahan redaksi seperti "tempoh" menjadi "tempo".',
        },
      ],
      flashcard: [
        {
          depan: 'Vacuum of Power',
          belakang: 'Kekosongan kekuasaan di Indonesia setelah Jepang menyerah pada 14 Agustus 1945 sebelum Sekutu datang.',
        },
        {
          depan: 'Peristiwa Rengasdengklok',
          belakang: 'Pengamanan Soekarno-Hatta oleh golongan muda pada 16 Agustus 1945 agar terbebas dari pengaruh Jepang.',
        },
        {
          depan: 'Achmad Soebardjo',
          belakang: 'Tokoh penengah yang menjamin proklamasi digelar paling lambat 17 Agustus 1945 dan ikut merumuskan naskah.',
        },
        {
          depan: 'Laksamana Tadashi Maeda',
          belakang: 'Perwira Angkatan Laut Jepang yang rumahnya di Jl. Imam Bonjol No. 1 menjadi tempat perumusan teks Proklamasi.',
        },
        {
          depan: 'Sayuti Melik',
          belakang: 'Tokoh yang mengetik naskah Proklamasi dan menyempurnakan beberapa redaksi kalimat.',
        },
        {
          depan: 'Jl. Pegangsaan Timur No. 56',
          belakang: 'Lokasi pembacaan teks Proklamasi Kemerdekaan Indonesia pada 17 Agustus 1945 pukul 10.00 WIB.',
        },
      ],
    },
    hasilSederhana: {
      ringkasan: [
        'Setelah Jepang kalah perang pada Agustus 1945, tidak ada yang berkuasa di Indonesia (**kekosongan kekuasaan**).',
        'Anak-anak muda membawa Bung Karno dan Bung Hatta ke **Rengasdengklok** supaya berani cepat-cepat menyatakan merdeka tanpa menunggu Jepang.',
        'Malam harinya, teks Proklamasi ditulis di rumah **Laksamana Maeda** lalu diketik rapi oleh **Sayuti Melik**.',
        'Pada **17 Agustus 1945 jam 10 pagi**, Indonesia resmi merdeka saat Bung Karno membacakan Proklamasi.',
      ],
      kuis: [
        {
          tanya: 'Apa yang terjadi pada negara Jepang pada 14 Agustus 1945?',
          opsi: [
            'Menyerah kalah kepada Sekutu',
            'Memenangkan Perang Dunia II',
            'Membantu membangun rumah di Pegangsaan Timur',
            'Mengibarkan bendera Merah Putih',
          ],
          jawaban: 0,
          alasan: 'Setelah kota Hiroshima dan Nagasaki dibom, Jepang menyerah tanpa syarat kepada Sekutu.',
        },
        {
          tanya: 'Ke kota manakah Bung Karno dan Bung Hatta dibawa oleh para pemuda pada 16 Agustus 1945?',
          opsi: ['Rengasdengklok', 'Surabaya', 'Bandung', 'Yogyakarta'],
          jawaban: 0,
          alasan: 'Mereka dibawa ke Rengasdengklok, Karawang agar jauh dari tekanan tentara Jepang di Jakarta.',
        },
        {
          tanya: 'Siapa yang mengetik naskah Proklamasi yang ditulis tangan oleh Bung Karno?',
          opsi: ['Sayuti Melik', 'Suhud', 'Laksamana Maeda', 'Wikana'],
          jawaban: 0,
          alasan: 'Sayuti Melik bertugas mengetik naskah tulisan tangan Soekarno hingga rapi.',
        },
        {
          tanya: 'Jam berapa teks Proklamasi dibacakan pada tanggal 17 Agustus 1945?',
          opsi: ['Pukul 10.00 WIB', 'Pukul 02.00 dini hari', 'Pukul 18.00 sore', 'Pukul 23.00 malam'],
          jawaban: 0,
          alasan: 'Proklamasi dibacakan pukul 10.00 WIB di Jalan Pegangsaan Timur Nomor 56 Jakarta.',
        },
        {
          tanya: 'Bendera apa yang dikibarkan setelah pembacaan Proklamasi selesai?',
          opsi: ['Sang Saka Merah Putih', 'Bendera Jepang', 'Bendera biru putih', 'Bendera kotak-kotak'],
          jawaban: 0,
          alasan: 'Setelah Proklamasi dibacakan, Sang Saka Merah Putih dikibarkan oleh Latief Hendraningrat dan Suhud.',
        },
      ],
      flashcard: [
        {
          depan: 'Kekosongan Kekuasaan',
          belakang: 'Masa saat Jepang sudah kalah tetapi tentara Sekutu belum datang ke Indonesia.',
        },
        {
          depan: 'Rengasdengklok',
          belakang: 'Tempat Soekarno dan Hatta diajak berunding oleh para pemuda pada 16 Agustus 1945.',
        },
        {
          depan: 'Rumah Maeda',
          belakang: 'Tempat aman di Jakarta tempat disusunnya naskah Proklamasi pada malam hari.',
        },
        {
          depan: 'Sayuti Melik',
          belakang: 'Orang yang mengetik naskah Proklamasi Kemerdekaan.',
        },
        {
          depan: '17 Agustus 1945',
          belakang: 'Hari kemerdekaan Indonesia saat Proklamasi dibacakan pukul 10.00 WIB.',
        },
        {
          depan: 'Latief & Suhud',
          belakang: 'Dua tokoh yang mengibarkan bendera Merah Putih saat Proklamasi.',
        },
      ],
    },
  },
  {
    id: 'ppkn-uud45',
    label: 'PPKn — Pancasila & UUD 1945',
    mapel: 'PPKn',
    jenjang: 'SMP',
    judul: 'Kedudukan Pancasila dan Pembukaan UUD 1945',
    ringkasSingkat: 'Pancasila sebagai dasar negara dan pandangan hidup bangsa serta makna pokok pikiran Pembukaan UUD 1945.',
    catatan: `Pancasila memiliki kedudukan utama sebagai dasar negara Republik Indonesia sekaligus pandangan hidup bangsa. Sebagai dasar negara, Pancasila menjadi sumber dari segala sumber hukum negara sehingga seluruh peraturan perundang-undangan tidak boleh bertentangan dengan nilai-nilai ketuhanan, kemanusiaan, persatuan, kerakyatan, dan keadilan sosial. Sebagai pandangan hidup, Pancasila menjadi pedoman sikap dan perilaku sehari-hari warga negara dalam kehidupan bermasyarakat, berbangsa, dan bernegara.

Kelima sila Pancasila tercantum secara resmi dalam alinea keempat Pembukaan Undang-Undang Dasar Negara Republik Indonesia Tahun 1945. Pembukaan UUD 1945 merupakan bagian yang tidak dapat diubah karena memuat kaidah fundamental negara, tujuan nasional, serta bentuk negara kesatuan yang berkedaulatan rakyat. Keempat alinea dalam Pembukaan UUD 1945 mengandung makna mendalam: alinea pertama menegaskan penolakan terhadap penjajahan di dunia; alinea kedua mencerminkan cita-cita negara yang merdeka, bersatu, berdaulat, adil, dan makmur; alinea ketiga menyatakan kemerdekaan sebagai berkat rahmat Tuhan Yang Maha Esa; dan alinea keempat memuat tujuan negara serta dasar negara Pancasila.

Dalam penerapannya di lingkungan sekolah, nilai-nilai Pancasila dapat diwujudkan melalui tindakan sederhana seperti menghormati teman yang berbeda agama, bermusyawarah saat memilih ketua kelas, bersikap adil dalam kerja kelompok, serta menjaga kerukunan antarwarga sekolah.`,
    tutorPresets: [
      {
        tanya: 'Apa beda Pancasila sebagai dasar negara dan pandangan hidup?',
        jawab: 'Sebagai dasar negara, Pancasila mengatur penyelenggaraan negara dan menjadi sumber hukum; sedangkan sebagai pandangan hidup, Pancasila menjadi pedoman perilaku sehari-hari masyarakat.',
      },
      {
        tanya: 'Mengapa Pembukaan UUD 1945 tidak boleh diubah?',
        jawab: 'Karena Pembukaan UUD 1945 memuat kaidah fundamental negara, tujuan nasional, bentuk negara kesatuan, dan rumusan dasar negara Pancasila.',
      },
    ],
    hasilNormal: {
      ringkasan: [
        '**Pancasila** berkedudukan sebagai **dasar negara** (sumber segala sumber hukum) dan **pandangan hidup** bangsa Indonesia.',
        'Rumusan sah Pancasila tercantum dalam **alinea keempat Pembukaan UUD 1945** yang memuat kaidah fundamental negara.',
        'Empat alinea Pembukaan UUD 1945 menegaskan **penolakan penjajahan**, **cita-cita kemerdekaan**, **rahmat Tuhan**, serta **tujuan negara**.',
        'Di sekolah, nilai Pancasila tampak dalam **toleransi**, **musyawarah**, dan **keadilan** saat bekerja sama.',
      ],
      kuis: [
        {
          tanya: 'Apa arti kedudukan Pancasila sebagai dasar negara Indonesia?',
          opsi: [
            'Menjadi sumber dari segala sumber hukum dan dasar penyelenggaraan negara',
            'Hanya dipakai sebagai semboyan saat upacara bendera',
            'Boleh diganti kapan saja oleh peraturan daerah',
            'Hanya berlaku bagi pelajar di sekolah negeri',
          ],
          jawaban: 0,
          alasan: 'Sebagai dasar negara, Pancasila menjadi sumber dari segala sumber hukum sehingga semua peraturan tidak boleh bertentangan dengannya.',
        },
        {
          tanya: 'Di bagian manakah dari Pembukaan UUD 1945 rumusan Pancasila tercantum?',
          opsi: ['Alinea pertama', 'Alinea kedua', 'Alinea ketiga', 'Alinea keempat'],
          jawaban: 3,
          alasan: 'Catatan menjelaskan bahwa kelima sila Pancasila tercantum secara resmi pada alinea keempat Pembukaan UUD 1945.',
        },
        {
          tanya: 'Alinea Pembukaan UUD 1945 yang menyatakan penolakan tegas terhadap segala bentuk penjajahan adalah?',
          opsi: ['Alinea pertama', 'Alinea kedua', 'Alinea ketiga', 'Alinea keempat'],
          jawaban: 0,
          alasan: 'Alinea pertama Pembukaan UUD 1945 menegaskan penolakan terhadap penjajahan di atas dunia.',
        },
        {
          tanya: 'Mengapa Pembukaan UUD 1945 tidak dapat diubah?',
          opsi: [
            'Karena memuat kaidah fundamental, tujuan nasional, dan dasar negara Pancasila',
            'Karena ditulis dalam bahasa asing yang sulit diterjemahkan',
            'Karena hanya terdiri atas satu kalimat pendek',
            'Karena sudah tidak berlaku lagi di masa kini',
          ],
          jawaban: 0,
          alasan: 'Pembukaan UUD 1945 memuat kaidah fundamental negara, tujuan nasional, dan bentuk negara kesatuan.',
        },
        {
          tanya: 'Manakah contoh penerapan sila keempat Pancasila di lingkungan sekolah?',
          opsi: [
            'Bermusyawarah secara terbuka saat memilih ketua kelas',
            'Mengerjakan semua tugas sendirian tanpa berdiskusi',
            'Memaksa teman mengikuti pendapat pribadi',
            'Menyontek saat ulangan berlangsung',
          ],
          jawaban: 0,
          alasan: 'Catatan mencontohkan musyawarah saat memilih ketua kelas sebagai wujud nilai Pancasila di sekolah.',
        },
      ],
      flashcard: [
        {
          depan: 'Dasar Negara',
          belakang: 'Kedudukan Pancasila sebagai landasan hukum tertinggi dan pedoman penyelenggaraan negara.',
        },
        {
          depan: 'Pandangan Hidup Bangsa',
          belakang: 'Kedudukan Pancasila sebagai pegangan sikap dan perilaku sehari-hari warga Indonesia.',
        },
        {
          depan: 'Alinea 1 Pembukaan UUD 1945',
          belakang: 'Berisi ketegasan bahwa penjajahan di atas dunia harus dihapuskan.',
        },
        {
          depan: 'Alinea 2 Pembukaan UUD 1945',
          belakang: 'Memuat cita-cita negara Indonesia yang merdeka, bersatu, berdaulat, adil, dan makmur.',
        },
        {
          depan: 'Alinea 3 Pembukaan UUD 1945',
          belakang: 'Menyatakan bahwa kemerdekaan adalah berkat rahmat Allah Yang Maha Kuasa.',
        },
        {
          depan: 'Alinea 4 Pembukaan UUD 1945',
          belakang: 'Memuat tujuan nasional negara Indonesia dan rumusan dasar negara Pancasila.',
        },
      ],
    },
    hasilSederhana: {
      ringkasan: [
        '**Pancasila** adalah aturan dasar negara kita sekaligus petunjuk sikap baik kita sehari-hari.',
        'Semua peraturan di Indonesia harus cocok dengan Pancasila dan tertulis di bagian keempat **Pembukaan UUD 1945**.',
        'Pembukaan UUD 1945 berisi semangat **anti penjajahan**, **rasa syukur kepada Tuhan**, dan **cita-cita negara adil makmur**.',
        'Contoh sikap Pancasila di sekolah adalah **rukun dengan teman**, **diskusi bersama**, dan **bersikap adil**.',
      ],
      kuis: [
        {
          tanya: 'Jika ada peraturan baru di Indonesia, apakah boleh bertentangan dengan Pancasila?',
          opsi: [
            'Tidak boleh, karena Pancasila sumber segala hukum',
            'Boleh saja asal disetujui satu kelas',
            'Boleh kalau hanya berlaku hari Minggu',
            'Tergantung cuaca hari itu',
          ],
          jawaban: 0,
          alasan: 'Pancasila adalah dasar negara, jadi semua peraturan harus sejalan dengan nilai Pancasila.',
        },
        {
          tanya: 'Di paragraf (alinea) ke berapa dalam Pembukaan UUD 1945 isi Pancasila dituliskan?',
          opsi: ['Alinea keempat', 'Alinea pertama', 'Alinea kedua', 'Tidak ada di UUD 1945'],
          jawaban: 0,
          alasan: 'Lima sila Pancasila tertulis di alinea keempat Pembukaan UUD 1945.',
        },
        {
          tanya: 'Sikap yang sesuai dengan Pancasila saat memilih ketua kelas adalah?',
          opsi: [
            'Berdiskusi atau bermusyawarah bersama',
            'Menunjuk diri sendiri secara paksa',
            'Bertengkar dengan teman sekelas',
            'Tidak peduli dan keluar kelas',
          ],
          jawaban: 0,
          alasan: 'Bermusyawarah memilih ketua kelas mencerminkan nilai kerakyatan dalam Pancasila.',
        },
        {
          tanya: 'Apa pesan utama alinea pertama Pembukaan UUD 1945?',
          opsi: [
            'Menolak segala bentuk penjajahan',
            'Mengatur jadwal liburan sekolah',
            'Membuat peraturan lalu lintas',
            'Menentukan warna seragam sekolah',
          ],
          jawaban: 0,
          alasan: 'Alinea pertama menyatakan bahwa penjajahan tidak sesuai perikemanusiaan dan harus dihapuskan.',
        },
        {
          tanya: 'Bagaimana wujud menghormati teman berbeda agama di sekolah?',
          opsi: [
            'Memberi kesempatan beribadah dan tetap berteman rukun',
            'Menjauhi teman yang berbeda keyakinan',
            'Mengganggu teman saat berdoa',
            'Memilih-milih teman hanya yang sama saja',
          ],
          jawaban: 0,
          alasan: 'Menghormati teman berbeda agama menjaga kerukunan sesuai nilai Ketuhanan dan Persatuan.',
        },
      ],
      flashcard: [
        {
          depan: 'Pancasila Dasar Negara',
          belakang: 'Aturan pokok tempat berdirinya hukum dan pemerintahan Indonesia.',
        },
        {
          depan: 'Pandangan Hidup',
          belakang: 'Pedoman bersikap baik dalam kehidupan sehari-hari.',
        },
        {
          depan: 'Pembukaan UUD 1945',
          belakang: 'Bagian awal konstitusi yang berisi tujuan negara dan Pancasila (tidak boleh diubah).',
        },
        {
          depan: 'Musyawarah',
          belakang: 'Berdiskusi bersama untuk mencari keputusan yang adil.',
        },
        {
          depan: 'Toleransi',
          belakang: 'Saling menghargai teman meski berbeda agama, suku, atau pendapat.',
        },
        {
          depan: 'Cita-cita Negara',
          belakang: 'Menjadi bangsa yang merdeka, bersatu, berdaulat, adil, dan makmur.',
        },
      ],
    },
  },
  {
    id: 'rpl-basis-data',
    label: 'RPL — Basis Data & SQL',
    mapel: 'RPL (Rekayasa Perangkat Lunak)',
    jenjang: 'SMA',
    judul: 'Basis Data Relasional, Primary Key, & Query SQL',
    ringkasSingkat: 'Konsep tabel relasional, Primary Key vs Foreign Key, serta perintah dasar SQL SELECT, INSERT, UPDATE, dan DELETE.',
    catatan: `Dalam jurusan Rekayasa Perangkat Lunak (RPL), basis data relasional menyimpan data secara terstruktur ke dalam tabel-tabel yang terdiri atas baris (record) dan kolom (field/atribut). Setiap tabel sebaiknya memiliki satu Primary Key, yaitu kolom unik yang membedakan setiap baris data sehingga tidak ada data ganda, misalnya kolom id_siswa atau NISN. Untuk menghubungkan satu tabel dengan tabel lain, digunakan Foreign Key yang merujuk ke Primary Key pada tabel induk, seperti tabel nilai yang merujuk ke id_siswa di tabel siswa.

Untuk mengelola data di dalam basis data relasional, programmer menggunakan bahasa SQL (Structured Query Language). Terdapat empat operasi dasar data (CRUD) yang sering dipakai dalam pembuatan aplikasi, yaitu SELECT untuk membaca atau menampilkan data, INSERT INTO untuk menambahkan baris data baru, UPDATE untuk mengubah data yang sudah ada, dan DELETE untuk menghapus data tertentu. Penggunaan klausa WHERE pada perintah UPDATE dan DELETE sangat krusial agar perubahan atau penghapusan hanya mengenai baris yang ditargetkan, bukan seluruh isi tabel.

Selain operasi satu tabel, SQL juga mendukung penggabungan beberapa tabel menggunakan perintah JOIN, seperti INNER JOIN untuk menampilkan data yang saling cocok di kedua tabel. Sebelum menulis query di aplikasi web atau mobile, pengembang RPL juga merancang struktur tabel menggunakan ERD (Entity Relationship Diagram) dan menerapkan normalisasi agar tidak terjadi duplikasi data yang memboroskan memori serta memicu inkonsistensi.`,
    tutorPresets: [
      {
        tanya: 'Apa bedanya Primary Key dan Foreign Key?',
        jawab: 'Primary Key adalah identitas unik di tabelnya sendiri (seperti KTP atau NISN yang tidak boleh kembar), sedangkan Foreign Key adalah kolom penghubung di tabel lain yang menunjuk ke Primary Key tabel induk.',
      },
      {
        tanya: 'Kenapa lupa WHERE saat UPDATE atau DELETE berbahaya?',
        jawab: 'Jika perintah UPDATE atau DELETE dijalankan tanpa klausa WHERE, seluruh baris data di dalam tabel akan ikut terubah atau terhapus sekaligus.',
      },
    ],
    hasilNormal: {
      ringkasan: [
        '**Basis data relasional** menyimpan data dalam tabel berisi baris (**record**) dan kolom (**field**).',
        '**Primary Key** menjadi penanda unik setiap baris, sedangkan **Foreign Key** menghubungkan antartabel yang berelasi.',
        'Operasi dasar SQL mencakup **SELECT** (baca), **INSERT** (tambah), **UPDATE** (ubah), dan **DELETE** (hapus) dengan filter **WHERE**.',
        '**INNER JOIN** menggabungkan data yang berpasangan dari dua tabel atau lebih berdasarkan kolom relasinya.',
        'Perancangan tabel memakai **ERD** dan **normalisasi** mencegah data ganda serta inkonsistensi aplikasi.',
      ],
      kuis: [
        {
          tanya: 'Apa fungsi utama Primary Key pada sebuah tabel basis data?',
          opsi: [
            'Menjadi identitas unik pembeda setiap baris agar tidak ada duplikat',
            'Menghapus seluruh isi tabel secara otomatis setiap hari',
            'Mengubah warna tampilan aplikasi web di browser',
            'Menyimpan file gambar dan video berukuran besar saja',
          ],
          jawaban: 0,
          alasan: 'Primary Key adalah kolom unik yang membedakan tiap baris data dalam satu tabel sehingga tidak ada entri kembar.',
        },
        {
          tanya: 'Kolom di suatu tabel yang merujuk ke Primary Key tabel lain disebut apa?',
          opsi: ['Super Key', 'Foreign Key', 'Duplicate Key', 'Index Key'],
          jawaban: 1,
          alasan: 'Foreign Key berfungsi menghubungkan tabel anak dengan Primary Key pada tabel induknya.',
        },
        {
          tanya: 'Perintah SQL manakah yang dipakai untuk menambahkan baris data baru ke dalam tabel?',
          opsi: ['SELECT FROM', 'INSERT INTO', 'ALTER TABLE', 'GROUP BY'],
          jawaban: 1,
          alasan: 'Operasi CRUD untuk menambahkan baris baru pada SQL menggunakan perintah INSERT INTO.',
        },
        {
          tanya: 'Mengapa klausa WHERE sangat penting saat menjalankan perintah DELETE atau UPDATE?',
          opsi: [
            'Agar perubahan atau penghapusan hanya mengenai baris tertentu saja',
            'Agar database otomatis membuat cadangan PDF',
            'Supaya jumlah kolom bertambah dua kali lipat',
            'Agar query bisa berjalan tanpa nama tabel',
          ],
          jawaban: 0,
          alasan: 'Tanpa klausa WHERE, perintah UPDATE atau DELETE akan mengubah maupun menghapus seluruh baris di tabel.',
        },
        {
          tanya: 'Apa tujuan penerapan normalisasi dan ERD sebelum membuat tabel database?',
          opsi: [
            'Memperbanyak data duplikat di berbagai tabel',
            'Menghapus seluruh relasi antartabel',
            'Mencegah duplikasi data dan menjaga konsistensi struktur tabel',
            'Mematikan sistem login pada aplikasi web',
          ],
          jawaban: 2,
          alasan: 'Perancangan ERD dan normalisasi memastikan struktur tabel rapi tanpa duplikasi data yang memicu inkonsistensi.',
        },
      ],
      flashcard: [
        {
          depan: 'Primary Key',
          belakang: 'Kolom kunci unik dalam sebuah tabel yang membedakan setiap baris data (tidak boleh sama atau kosong).',
        },
        {
          depan: 'Foreign Key',
          belakang: 'Kolom penghubung di tabel lain yang nilainya merujuk ke Primary Key tabel induk.',
        },
        {
          depan: 'CRUD dalam SQL',
          belakang: 'Create (INSERT), Read (SELECT), Update (UPDATE), dan Delete (DELETE).',
        },
        {
          depan: 'Klausa WHERE',
          belakang: 'Penyaring kondisi pada query SQL agar hanya memproses baris data yang memenuhi syarat.',
        },
        {
          depan: 'INNER JOIN',
          belakang: 'Perintah SQL untuk menggabungkan baris yang datanya saling cocok dari dua tabel atau lebih.',
        },
        {
          depan: 'Normalisasi & ERD',
          belakang: 'Cara merancang tabel relasional secara visual dan rapi agar terhindar dari data ganda.',
        },
      ],
    },
    hasilSederhana: {
      ringkasan: [
        '**Database** itu seperti lemari arsip rapi berisi kotak tabel bernama **baris** dan **kolom**.',
        '**Primary Key** mirip nomor induk unik supaya tidak ada dua siswa tertukar, sedangkan **Foreign Key** adalah tali penghubung antarkotak.',
        'Bahasa **SQL** dipakai buat **baca (SELECT)**, **isi (INSERT)**, **ganti (UPDATE)**, dan **hapus (DELETE)** data.',
        'Jangan lupa tulis syarat **WHERE** saat menghapus atau mengganti data agar data teman lain tidak ikut terhapus!',
      ],
      kuis: [
        {
          tanya: 'Kalau diibaratkan kartu pelajar, Primary Key di tabel siswa itu mirip apa?',
          opsi: [
            'Nomor induk (NISN) yang unik dan tidak boleh kembar',
            'Warna baju seragam yang sama semua',
            'Hari libur sekolah',
            'Nama makanan favorit di kantin',
          ],
          jawaban: 0,
          alasan: 'Primary Key memastikan tiap data punya nomor tanda pengenal unik sehingga tidak tertukar.',
        },
        {
          tanya: 'Apa tugas dari Foreign Key?',
          opsi: [
            'Menghubungkan data satu tabel ke tabel pasangannya',
            'Mematikan komputer server secara tiba-tiba',
            'Menghapus nama siswa dari absen',
            'Memperbesar ukuran font tulisan',
          ],
          jawaban: 0,
          alasan: 'Foreign Key bekerja seperti jembatan penghubung antara dua tabel yang berkaitan.',
        },
        {
          tanya: 'Kalau ingin memasukkan data siswa baru ke tabel database, kata perintah SQL-nya adalah?',
          opsi: ['INSERT', 'DELETE', 'STOP', 'PRINT'],
          jawaban: 0,
          alasan: 'INSERT dipakai untuk memasukkan data baru ke dalam tabel database.',
        },
        {
          tanya: 'Apa risiko kalau mengetik perintah DELETE tanpa menulis WHERE?',
          opsi: [
            'Semua isi tabel bisa terhapus habis sekaligus',
            'Database langsung berubah menjadi game catur',
            'Layar monitor berubah menjadi hitam putih',
            'Tidak terjadi apa-apa karena tabel bertambah',
          ],
          jawaban: 0,
          alasan: 'WHERE berfungsi memberi tahu data mana yang dipilih; tanpanya, semua baris di tabel ikut terhapus.',
        },
        {
          tanya: 'Apa guna menggabungkan tabel pakai JOIN?',
          opsi: [
            'Melihat data nama siswa sekaligus nilainya dari dua tabel berbeda secara bersamaan',
            'Mengganti kata sandi Wi-Fi sekolah',
            'Membagi satu tabel menjadi seribu potongan acak',
            'Menghapus seluruh kolom angka',
          ],
          jawaban: 0,
          alasan: 'JOIN menyatukan informasi yang tersimpan di beberapa tabel berbeda menjadi satu tampilan utuh.',
        },
      ],
      flashcard: [
        {
          depan: 'Database Relasional',
          belakang: 'Kumpulan tabel data yang saling terhubung rapi seperti daftar siswa dan daftar nilai.',
        },
        {
          depan: 'Primary Key',
          belakang: 'Nomor tanda pengenal unik tiap baris data supaya tidak ada yang kembar.',
        },
        {
          depan: 'Foreign Key',
          belakang: 'Kunci penghubung yang mengaitkan satu tabel ke tabel induknya.',
        },
        {
          depan: 'SELECT',
          belakang: 'Perintah SQL untuk mencari dan menampilkan data dari tabel.',
        },
        {
          depan: 'WHERE',
          belakang: 'Penanda target khusus supaya cuma baris tertentu yang diubah atau dihapus.',
        },
        {
          depan: 'ERD',
          belakang: 'Gambar peta rencana hubungan antartabel sebelum kita bikin program.',
        },
      ],
    },
  },
];

export function getSampleById(id) {
  return SAMPLE_NOTES.find((item) => item.id === id) || SAMPLE_NOTES[0];
}
