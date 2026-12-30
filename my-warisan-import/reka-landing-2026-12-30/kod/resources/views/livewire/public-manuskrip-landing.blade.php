@php
    use App\Support\DisplayText;
    use App\Support\UlamaTersembunyi;
    use App\Support\SultanTersembunyi;
    use Illuminate\Support\Str;

    $jumUlama  = $totalUlama - UlamaTersembunyi::count();
    $jumSultan = $totalSultan - SultanTersembunyi::count();
    $ulamaList  = UlamaTersembunyi::reject($featuredUlama);
    $sultanList = SultanTersembunyi::reject($featuredSultan);
    $no = fn ($id) => 'No. ' . str_pad((string) $id, 4, '0', STR_PAD_LEFT);
@endphp

{{--
    Landing MyWarisan v13 (reka semula 30/12/2026).
    Gaya ikut demo haziqbuilds (anjung-nyiur, sora-brew), atas latar gambar asal di seluruh halaman:
    satu font display berkarakter, senarai bergaris ganti kad, butang segi empat.
    Semua gaya diskop di bawah .mw-landing; halaman lain tidak berubah.
--}}
<div class="mw-landing">
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Alegreya:ital,wght@0,700;0,800;1,500&family=Alegreya+Sans:wght@400;500;700&family=Alegreya+Sans+SC:wght@500;700&display=swap" rel="stylesheet">
    @include('livewire.partials.mw-landing-style')

    {{-- BAR ATAS --}}
    <header class="ml-top">
        <div class="ml-wrap ml-top-row">
            <a class="ml-brand" href="{{ url('/manuskrip') }}">
                <img src="{{ asset('images/logo.png') }}" alt="" width="38" height="38">
                <span>My<em>Warisan</em></span>
            </a>
            <nav class="ml-nav" aria-label="Koleksi">
                <a href="{{ route('ulama_dashboard') }}">Ulama</a>
                <a href="{{ route('manuskrip_dashboard') }}">Manuskrip</a>
                <a href="{{ route('sultan_dashboard') }}">Kesultanan</a>
                <a href="#negeri">Negeri</a>
                <a href="{{ url('/info') }}">Tentang</a>
            </nav>
            <div class="ml-top-act">
                <button class="mw-search-btn ml-top-cta" type="button">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5" stroke-linecap="round"/></svg>
                    <span>Cari arkib</span>
                </button>
                <button class="ml-burger" type="button" aria-label="Buka menu" @click="sidebarOpen = true">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>
                </button>
            </div>
        </div>
    </header>

    {{-- HERO: atas latar asal --}}
    <section class="ml-hero">
        <div class="ml-wrap ml-hero-grid">
            <div class="ml-hero-copy">
                <p class="ml-kicker">Arkib digital &middot; Diterajui UniSZA</p>
                <h1>Warisan ilmu <em>dan</em> daulat Melayu, terhimpun semula.</h1>
                <p class="ml-lede">
                    Biodata ulama, manuskrip dan salasilah kesultanan dari {{ $negeri->count() }} negeri,
                    disusun untuk pelajar, penyelidik dan sesiapa yang ingin mengenali warisan sendiri.
                </p>

                <form class="ml-search" method="GET" action="{{ url('/carian') }}" role="search">
                    <label class="ml-sr" for="ml-q">Cari dalam arkib</label>
                    <input id="ml-q" type="search" name="q" placeholder="Cari nama ulama, sultan atau judul manuskrip" autocomplete="off" required minlength="2">
                    <button type="submit">Cari</button>
                </form>
                <a class="ml-text-link" href="#negeri">atau pilih negeri anda <span aria-hidden="true">&darr;</span></a>
            </div>

            <figure class="ml-hero-art">
                <img src="{{ asset('images/logo.png') }}" alt="Lambang MyWarisan: potret ulama bersama kitab dan gulungan manuskrip" width="460" height="460">
            </figure>
        </div>
    </section>

    {{-- FAKTA ARKIB --}}
    <section class="ml-facts" aria-label="Isi arkib">
        <div class="ml-wrap ml-facts-row">
            <a href="{{ route('ulama_dashboard') }}"><span>Ulama</span><b>{{ number_format($jumUlama) }}</b><small>biodata tokoh</small></a>
            <a href="{{ route('manuskrip_dashboard') }}"><span>Manuskrip</span><b>{{ number_format($totalManuskrip) }}</b><small>karya &amp; kitab</small></a>
            <a href="{{ route('sultan_dashboard') }}"><span>Kesultanan</span><b>{{ number_format($jumSultan) }}</b><small>rekod pemerintah</small></a>
            <a href="#negeri"><span>Negeri</span><b>{{ $negeri->count() }}</b><small>seluruh Malaysia</small></a>
        </div>
    </section>

    {{-- NEGERI --}}
    <section class="ml-block" id="negeri">
        <div class="ml-wrap ml-split">
            <div class="ml-split-head">
                <h2>Mula dari negeri anda.</h2>
                <p>Pilih negeri untuk melihat ulamanya. Manuskrip dan Kesultanan negeri itu boleh dibuka di halaman yang sama.</p>
            </div>
            <ul class="ml-negeri">
                @foreach ($negeri as $n)
                    <li>
                        <a href="{{ route('ulama_dashboard', ['negeri' => $n->negeri_id]) }}">
                            <span class="ml-flag">
                                @if ($n->flag_image)<img src="{{ asset($n->flag_image) }}" alt="" loading="lazy">@else<span>{{ mb_substr($n->nama_negeri, 0, 1) }}</span>@endif
                            </span>
                            <span>{{ $n->nama_negeri }}</span>
                        </a>
                    </li>
                @endforeach
            </ul>
        </div>
    </section>

    {{-- ULAMA PILIHAN: blok hijau --}}
    <section class="ml-block ml-block--hijau">
        <div class="ml-wrap ml-split">
            <div class="ml-split-head">
                <p class="ml-kicker">Koleksi Ulama</p>
                <h2>Ulama pilihan</h2>
                <p>Tokoh yang mengajar, mengarang dan membina institusi ilmu di negeri masing-masing.</p>
                <a class="ml-text-link" href="{{ route('ulama_dashboard') }}">Lihat semua {{ number_format($jumUlama) }} ulama <span aria-hidden="true">&rarr;</span></a>
            </div>
            <div class="ml-people ml-people--4">
                @foreach ($ulamaList as $u)
                    @php $nama = DisplayText::ulamaPrimaryName($u->nama_ulama, $u->nama_gelaran, $u->nama_popular); @endphp
                    <a class="ml-person" href="{{ route('ulama.show', $u->ulama_id) }}">
                        <span class="ml-portrait ml-portrait--sq">
                            @if ($p = $this->storageUrl($u->galeri))<img src="{{ $p }}" alt="{{ $nama }}" loading="lazy">@else<span class="ml-initial" aria-hidden="true">{{ mb_substr($nama, 0, 1) }}</span>@endif
                        </span>
                        <span class="ml-cap">{{ $no($u->ulama_id) }} &middot; {{ $u->negeri?->nama_negeri ?: 'Negeri belum direkodkan' }}</span>
                        <h3>{{ $nama }}</h3>
                    </a>
                @endforeach
            </div>
        </div>
    </section>

    {{-- KESULTANAN PILIHAN: blok kertas --}}
    <section class="ml-block ml-block--kesumba">
        <div class="ml-wrap">
            <div class="ml-row-head">
                <div>
                    <p class="ml-kicker ml-kicker--kesumba">Koleksi Kesultanan</p>
                    <h2>Kesultanan pilihan</h2>
                </div>
                <a class="ml-text-link" href="{{ route('sultan_dashboard') }}">Lihat semua {{ number_format($jumSultan) }} kesultanan <span aria-hidden="true">&rarr;</span></a>
            </div>
            <div class="ml-people ml-people--3">
                @foreach ($sultanList as $s)
                    @php
                        $p = $this->storageUrl($s->gambar) ?? $this->storageUrl($s->galeri);
                        $nama = DisplayText::name($s->nama_sultan, 90);
                    @endphp
                    <a class="ml-person ml-person--sultan" href="{{ route('sultan.show', $s->sultan_id) }}">
                        <span class="ml-portrait">
                            @if ($p)<img src="{{ $p }}" alt="{{ $nama }}" loading="lazy">@else<span class="ml-initial" aria-hidden="true">{{ mb_substr($nama, 0, 1) }}</span>@endif
                        </span>
                        <span class="ml-cap">{{ $no($s->sultan_id) }} &middot; {{ $s->negeri?->nama_negeri ?: 'Negeri belum direkodkan' }}</span>
                        <h3>{{ $nama }}</h3>
                    </a>
                @endforeach
            </div>
        </div>
    </section>

    {{-- MANUSKRIP TERKINI: senarai katalog bergaris (seperti menu) atas blok dakwat --}}
    <section class="ml-block">
        <div class="ml-wrap ml-split">
            <div class="ml-split-head">
                <p class="ml-kicker ml-kicker--kesumba">Koleksi Manuskrip</p>
                <h2>Baru masuk arkib</h2>
                <p>Manuskrip yang terakhir didaftarkan, dengan pengarang dan negeri asal.</p>
                <a class="ml-text-link" href="{{ route('manuskrip_dashboard') }}">Lihat semua {{ number_format($totalManuskrip) }} manuskrip <span aria-hidden="true">&rarr;</span></a>
            </div>
            @if ($latestManuskrip->isEmpty())
                <p class="ml-empty">Rekod manuskrip belum dimasukkan.</p>
            @else
                <ol class="ml-katalog">
                    @foreach ($latestManuskrip as $m)
                        @php $oleh = DisplayText::name(Str::before($m->pengarang ?: ($m->ulama_nama ?? ''), '. '), 80) ?: 'Belum direkodkan'; @endphp
                        <li>
                            <a href="{{ route('manuskrip.show', $m->id) }}">
                                <span class="ml-kat-no">{{ $no($m->id) }}</span>
                                <span class="ml-kat-main">
                                    <b>{{ $m->tajuk }}</b>
                                    <small>oleh {{ $oleh }}</small>
                                </span>
                                <span class="ml-kat-negeri">{{ $m->negeri_nama ?: '—' }}</span>
                            </a>
                        </li>
                    @endforeach
                </ol>
            @endif
        </div>
    </section>

    {{-- TENTANG: latar asal kelihatan semula --}}
    <section class="ml-about">
        <div class="ml-wrap">
            <div class="ml-about-sheet">
                <p class="ml-kicker">Tentang projek</p>
                <p class="ml-about-lede">Menambah nilai digital kepada khazanah negeri, supaya tokoh, karya dan institusi warisan terus dikenali generasi hari ini.</p>
                <p class="ml-about-body">
                    MyWarisan memetakan ulama silam, manuskrip dan kesultanan Melayu dalam satu arkib yang
                    tersusun: biodata penuh, galeri, salasilah dan lokasi sebenar setiap tokoh.
                    Projek ini diterajui oleh <b>Universiti Sultan Zainal Abidin (UniSZA)</b>.
                </p>
                <a class="ml-btn" href="{{ url('/info') }}">Baca lanjut tentang MyWarisan</a>
            </div>
        </div>
    </section>

    {{-- KAKI --}}
    <footer class="ml-foot">
        <div class="ml-wrap ml-foot-grid">
            <div>
                <a class="ml-brand" href="{{ url('/manuskrip') }}">
                    <img src="{{ asset('images/logo.png') }}" alt="" width="38" height="38">
                    <span>My<em>Warisan</em></span>
                </a>
                <p>Arkib digital ulama, manuskrip dan kesultanan Melayu.</p>
            </div>
            <nav aria-label="Pautan kaki">
                <a href="{{ route('ulama_dashboard') }}">Ulama</a>
                <a href="{{ route('manuskrip_dashboard') }}">Manuskrip</a>
                <a href="{{ route('sultan_dashboard') }}">Kesultanan</a>
                <a href="{{ url('/info') }}">Info MyWarisan</a>
                <a href="{{ url('/penghargaan') }}">Penghargaan</a>
                <a href="{{ url('/hubungi-kami') }}">Hubungi Kami</a>
            </nav>
            <address>
                <b>Universiti Sultan Zainal Abidin</b><br>
                Kampung Gong Badak, 21300 Kuala Nerus, Terengganu<br>
                <a href="https://maps.google.com/?q=Universiti+Sultan+Zainal+Abidin+Gong+Badak" target="_blank" rel="noopener">Buka di peta</a>
            </address>
        </div>
    </footer>
</div>
