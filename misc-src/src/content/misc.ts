// Everything on the four pages. Pictures go in public/<page>/ and are
// written here without a leading slash, e.g. 'lego/castle.jpg'.
//
// Everything below is PLACEHOLDER content: replace it with your own.

export type Link = { label: string; href: string }

// ---------- LEGO: the brick stack ----------
export type Build = {
  title: string
  // set number, piece count, year: whatever is worth a line
  meta?: string
  note?: string
  // square-ish photo shown in the grid; `full` opens on click
  img?: string
  full?: string
}

export const lego: { intro: string; builds: Build[] } = {
  intro: 'Builds I have put together over the years. Click a photo to see it whole.',
  builds: [
    { title: 'Sun, Earth and Moon', meta: 'Aug 2020', img: 'lego/02-sq.jpg', full: 'lego/02.jpg' },
    { title: 'Everyone Is Awesome', meta: 'Jan 2022', img: 'lego/15-sq.jpg', full: 'lego/15.jpg' },
    { title: 'LEGO Architecture skylines', meta: 'Sep 2023', img: 'lego/21-sq.jpg', full: 'lego/21.jpg' },
    { title: 'Cherry blossom tree', meta: 'Aug 2020', img: 'lego/04-sq.jpg', full: 'lego/04.jpg' },
    { title: 'Winter village', meta: 'Jan 2024', img: 'lego/06-sq.jpg', full: 'lego/06.jpg' },
    { title: 'Apartment', meta: 'Aug 2020', img: 'lego/01-sq.jpg', full: 'lego/01.jpg' },
    { title: 'Animal Crossing town', meta: 'Aug 2024', img: 'lego/13-sq.jpg', full: 'lego/13.jpg' },
    { title: "Animal Crossing: Isabelle's house", meta: 'Mar 2024', img: 'lego/08-sq.jpg', full: 'lego/08.jpg' },
    { title: 'Animal Crossing: island days', meta: 'Aug 2024', img: 'lego/12-sq.jpg', full: 'lego/12.jpg' },
    { title: 'Ship in a bottle', meta: 'Jun 2020', img: 'lego/17-sq.jpg', full: 'lego/17.jpg' },
    { title: 'NINJAGO town', meta: 'Sep 2023', img: 'lego/20-sq.jpg', full: 'lego/20.jpg' },
    { title: 'Eiffel Tower', meta: 'Nov 2019', img: 'lego/07-sq.jpg', full: 'lego/07.jpg' },
    { title: 'Wedding car', meta: 'Jun 2020', img: 'lego/18-sq.jpg', full: 'lego/18.jpg' },
    { title: 'Enchanted rose', meta: 'Mar 2023', img: 'lego/10-sq.jpg', full: 'lego/10.jpg' },
    { title: 'Red bus', meta: 'Jun 2020', img: 'lego/16-sq.jpg', full: 'lego/16.jpg' },
    { title: 'Animal Crossing brick calendar', meta: 'Jul 2024', img: 'lego/11-sq.jpg', full: 'lego/11.jpg' },
    { title: 'Easter bunnies', meta: 'Mar 2021', img: 'lego/19-sq.jpg', full: 'lego/19.jpg' },
    { title: "Children's Day carousel", meta: 'Aug 2020', img: 'lego/03-sq.jpg', full: 'lego/03.jpg' },
    { title: 'Mini me', meta: 'Mar 2023', note: 'A minifigure of me, made by me.', img: 'lego/09-sq.jpg', full: 'lego/09.jpg' },
    { title: 'Tulip and daisy', meta: 'Dec 2020', img: 'lego/14-sq.jpg', full: 'lego/14.jpg' },
    { title: 'Rick and Morty portal gun', meta: 'Aug 2020', img: 'lego/05-sq.jpg', full: 'lego/05.jpg' },
  ],
}

// ---------- Guitar: leaning by the desk ----------
// Covers posted to WeChat Channels (视频号), roughly newest first. Chinese titles carry
// an English name first: the official one where the song has one, else a
// translation. `date` is when it was posted.
export type Performance = {
  title: string
  date?: string
  note?: string
  // a cover picture, optional
  img?: string
  // a video under public/, played in the sheet; img is its poster
  video?: string
  // where to watch or listen (YouTube, Bilibili, Instagram, SoundCloud, ...)
  link?: Link
}

const clip = (day: string) => ({ video: `guitar/${day}.mp4`, img: `guitar/${day}.jpg` })

export const guitar: { intro: string; pieces: Performance[] } = {
  intro: 'Songs I have played and posted, mostly covers on acoustic guitar.',
  pieces: [
    { title: 'Too Smart (太聪明)', date: 'Jun 21, 2026', ...clip('2026-06-21') },
    { title: 'Twenty Three (才二十三)', date: 'Jul 15, 2026', ...clip('2026-07-15') },
    { title: 'Just Friends (普通朋友)', date: 'Dec 1, 2025', note: 'The intro, fingerstyle.', ...clip('2025-12-01') },
    { title: 'Unsaid (不说)', date: 'Jul 23, 2025', note: 'The interlude.', ...clip('2025-07-23') },
    { title: 'Love Song', date: 'Dec 21, 2023', ...clip('2023-12-21') },
    { title: 'Little Bug (小小虫)', date: 'Oct 13, 2023', ...clip('2023-10-13') },
    { title: 'Inside the Black Hole (黑洞里)', date: 'Sep 25, 2023', ...clip('2023-09-25') },
    { title: 'A Song for You (为你写的歌)', date: 'Sep 17, 2023', ...clip('2023-09-17') },
    { title: 'Where Is My Love (爱人呢)', date: 'Aug 21, 2023', ...clip('2023-08-21') },
    { title: 'Lu Xiaoyu (路小雨)', date: 'Apr 23, 2023', ...clip('2023-04-23') },
    { title: "Don't Ask (别问很可怕)", date: 'Apr 7, 2023', ...clip('2023-04-07') },
    { title: 'Point the Star', date: 'Mar 27, 2023', ...clip('2023-03-27') },
  ],
}

// ---------- Music: a crate of records ----------
// Each record stands in the crate spine out; the selected one turns to show
// its cover with the vinyl half out of the sleeve. Without a `cover` image a
// placeholder sleeve is drawn from `color` (and `ink` for its text).
export type Album = {
  title: string
  artist: string
  year: number
  color: string
  ink?: string
  // a square image: a path under public/, or a full URL
  cover?: string
  // a short clip of the first track, played while the record is out
  preview?: string
  blurb?: string
  tracks?: string[]
  link?: Link
}

export const music: { intro: string; records: Album[] } = {
  // songs I love, from my Apple Music: English, Japanese, Chinese, Korean.
  // Covers and 30-second previews are Apple's, served from Apple Music's CDN via
  // the iTunes Search API; nothing of theirs is copied into this repo.
  intro: 'Songs I love and keep coming back to. Scroll the crate; click a sleeve to pull it out.',
  records: [
    { title: 'Timely!!', artist: 'Anri (杏里)', year: 1983, color: '#a9c8ec', cover: 'https://is1-ssl.mzstatic.com/image/thumb/Music124/v4/72/26/5d/72265d48-d844-8217-1944-288436a50820/mzi.jgyybcqg.jpg/600x600bb.jpg', preview: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/b2/a5/02/b2a5022e-57ce-5a7e-d1bd-201318963955/mzaf_10036305965068727030.plus.aac.p.m4a', tracks: ['Windy Summer'], link: { label: 'Apple Music', href: 'https://music.apple.com/us/search?term=Timely%21%21%20Anri' } },
    { title: 'Best of Naoko Gushima', artist: 'Naoko Gushima (具島直子)', year: 1996, color: '#e7c9a5', cover: 'https://is1-ssl.mzstatic.com/image/thumb/Music115/v4/be/62/49/be624949-3011-2561-c034-847077298436/19UMGIM50302.rgb.jpg/600x600bb.jpg', preview: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/c0/3c/39/c03c394b-13c0-f91f-c893-1e1bde3c7120/mzaf_5996237232602995850.plus.aac.p.m4a', tracks: ['Monochrome', 'Madoromi', 'No, No. No.'], link: { label: 'Apple Music', href: 'https://music.apple.com/us/search?term=Best%20of%20Naoko%20Gushima%20Naoko%20Gushima' } },
    { title: "I'm O.K.", artist: 'David Tao (陶喆)', year: 1999, color: '#2b2f36', ink: '#f2c4a8', cover: 'https://is1-ssl.mzstatic.com/image/thumb/Music115/v4/d0/77/fc/d077fcf8-6a17-e7ea-6c91-6cf40ad39d81/825646245383.jpg/600x600bb.jpg', preview: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/d7/9e/dd/d79eddef-d4a6-33ae-e731-2701000fffc6/mzaf_2080107737912672656.plus.aac.p.m4a', tracks: ['Every Day (天天)'], link: { label: 'Apple Music', href: 'https://music.apple.com/us/search?term=I%27m%20O.K.%20David%20Tao' } },
    { title: 'Jay', artist: 'Jay Chou (周杰伦)', year: 2000, color: '#e8cfa4', cover: 'https://is1-ssl.mzstatic.com/image/thumb/Music125/v4/60/4c/f3/604cf3da-2be3-f55e-9b6d-cf0792d9d870/JAY.jpg/600x600bb.jpg', preview: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/42/97/aa/4297aae0-c997-12df-7d10-a14685cffcc6/mzaf_7566330534609965171.plus.aac.p.m4a', tracks: ['Adorable Lady (可爱女人)'], link: { label: 'Apple Music', href: 'https://music.apple.com/us/search?term=Jay%20Chou%20Jay' } },
    { title: 'Expo Expo', artist: 'm-flo', year: 2001, color: '#26303d', ink: '#e7c9a5', cover: 'https://is1-ssl.mzstatic.com/image/thumb/Music62/v4/dc/40/2d/dc402d69-3cbd-7608-8ab3-686eb0f64cbf/ANTCD-19569.jpg/600x600bb.jpg', preview: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/85/ba/b5/85bab57c-e6d7-d005-3523-e3c13cd1180d/mzaf_13220415532430587290.plus.aac.p.m4a', tracks: ['Yours Only,'], link: { label: 'Apple Music', href: 'https://music.apple.com/us/search?term=Expo%20Expo%20m-flo' } },
    { title: "I Don't Want a Lonely Christmas (我不要 Lonely Christmas)", artist: 'Eason Chan (陈奕迅)', year: 2003, color: '#7a2e2a', ink: '#f3dc9a', cover: 'https://is1-ssl.mzstatic.com/image/thumb/Music5/v4/b9/ae/9e/b9ae9eee-e88f-784e-779a-a0ea2448347e/4895087699423.jpg/600x600bb.jpg', preview: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview125/v4/5f/2d/f5/5f2df5fa-b66a-959a-4a20-1a07aead42fb/mzaf_7883116915318607495.plus.aac.p.m4a', tracks: ['Christmas Knot (聖誕結)'], link: { label: 'Apple Music', href: 'https://music.apple.com/us/search?term=%E8%81%96%E8%AA%95%E7%B5%90%20%E9%99%B3%E5%A5%95%E8%BF%85' } },
    { title: 'The Great Leap (太平盛世)', artist: 'David Tao (陶喆)', year: 2005, color: '#c4664a', ink: '#fbf6ee', cover: 'https://is1-ssl.mzstatic.com/image/thumb/Music125/v4/fe/ad/e7/feade7c8-826b-0379-fbf4-e59606db8e4c/825646245406.jpg/600x600bb.jpg', preview: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/2b/8a/27/2b8a27b5-dbba-2aa2-c606-555c78a97bee/mzaf_15471296049830560015.plus.aac.p.m4a', tracks: ['Susan Said (Susan說)'], link: { label: 'Apple Music', href: 'https://music.apple.com/us/search?term=The%20Great%20Leap%20David%20Tao' } },
    { title: 'Just Like You', artist: 'Keyshia Cole', year: 2007, color: '#efb2c2', cover: 'https://is1-ssl.mzstatic.com/image/thumb/Music211/v4/4a/86/e0/4a86e0a9-48ee-f27d-b0bd-2d4feefa9d1a/07UMGIM13281.rgb.jpg/600x600bb.jpg', preview: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/86/56/2e/86562ebc-63f3-5012-3d75-43fc101c04d8/mzaf_10190658468108975310.plus.aac.p.m4a', tracks: ['Fallin\' Out'], link: { label: 'Apple Music', href: 'https://music.apple.com/us/search?term=Just%20Like%20You%20Keyshia%20Cole' } },
    { title: 'Wonderland', artist: 'Khalil Fong (方大同)', year: 2007, color: '#a9c8ec', cover: 'https://is1-ssl.mzstatic.com/image/thumb/Music/c3/35/6c/mzi.slgaieio.jpg/600x600bb.jpg', preview: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/a2/dc/ef/a2dcef49-1e84-a3fe-2fa7-e64d4975a520/mzaf_13532011749310819147.plus.aac.p.m4a', tracks: ['Love Song'], link: { label: 'Apple Music', href: 'https://music.apple.com/us/search?term=Wonderland%20Khalil%20Fong' } },
    { title: 'Orange Moon', artist: 'Khalil Fong (方大同)', year: 2008, color: '#e8964f', ink: '#2b2925', cover: 'https://is1-ssl.mzstatic.com/image/thumb/Music115/v4/55/e9/12/55e91219-a730-0b97-da05-f99334921567/mzi.cupkqfev.jpg/600x600bb.jpg', preview: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/dd/7f/d2/dd7fd290-8b13-08af-2fa1-2d4887ca4837/mzaf_843613524196054364.plus.aac.p.m4a', tracks: ['1234567'], link: { label: 'Apple Music', href: 'https://music.apple.com/us/search?term=Orange%20Moon%20Khalil%20Fong' } },
    { title: 'Back to Wonderland', artist: 'Khalil Fong (方大同)', year: 2012, color: '#f3dc9a', cover: 'https://is1-ssl.mzstatic.com/image/thumb/Features115/v4/91/41/8c/91418cce-4b5b-a7a7-cf54-858af87966e3/dj.munrszcb.jpg/600x600bb.jpg', preview: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/f7/30/16/f7301679-d054-867d-588e-c895b3b6b998/mzaf_6211578697381710705.plus.aac.p.m4a', tracks: ['My Only Girl (麦恩莉)'], link: { label: 'Apple Music', href: 'https://music.apple.com/us/search?term=Back%20to%20Wonderland%20Khalil%20Fong' } },
    { title: 'The Truth', artist: 'Ledisi', year: 2013, color: '#b85c4a', ink: '#fbf6ee', cover: 'https://is1-ssl.mzstatic.com/image/thumb/Music116/v4/41/a1/8d/41a18dc6-b228-27f2-764f-7bf853caf32f/13UAEIM18542.rgb.jpg/600x600bb.jpg', preview: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/d3/21/a4/d321a477-a2c3-335e-792c-e77f4747ae82/mzaf_4824708091672927762.plus.aac.p.m4a', tracks: ['I Blame You'], link: { label: 'Apple Music', href: 'https://music.apple.com/us/search?term=The%20Truth%20Ledisi' } },
    { title: 'A Giant Step', artist: 'Dynamicduo & DJ Premier', year: 2014, color: '#1f2a44', ink: '#f2c4a8', cover: 'https://is1-ssl.mzstatic.com/image/thumb/Music122/v4/eb/19/90/eb199068-bebf-179c-4b3b-4099619e4726/8809603542342_Cover.jpg/600x600bb.jpg', preview: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/9d/33/73/9d33735f-1385-c846-feb6-cb2c916bd211/mzaf_3785962811610331092.plus.aac.p.m4a', tracks: ['Aeao'], link: { label: 'Apple Music', href: 'https://music.apple.com/us/search?term=Aeao%20Dynamicduo' } },
    { title: 'Angel 2 Me', artist: 'McKay', year: 2015, color: '#5a6f8f', ink: '#f4efe6', cover: 'https://is1-ssl.mzstatic.com/image/thumb/Music116/v4/ab/97/58/ab975832-a577-eb79-34b6-16b58b9360e8/8809435813566_Cover.jpg/600x600bb.jpg', preview: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/b8/80/4a/b8804a94-cd43-c46b-b1ab-bbfad9858f2c/mzaf_6348864029891271702.plus.aac.p.m4a', tracks: ['Angel 2 Me (feat. Jeff Bernat)'], link: { label: 'Apple Music', href: 'https://music.apple.com/us/search?term=Angel%202%20Me%20McKay' } },
    { title: 'The Red', artist: 'Red Velvet', year: 2015, color: '#b85c4a', ink: '#fbf6ee', cover: 'https://is1-ssl.mzstatic.com/image/thumb/Music124/v4/50/14/73/50147387-10df-0069-2a32-8bad4cdac40d/mzm.mexlgnue.jpg/600x600bb.jpg', preview: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/1e/4b/3e/1e4b3e62-0cf9-bcd9-818b-0f09faf6150d/mzaf_16689167311809908955.plus.aac.p.m4a', tracks: ['Day 1'], link: { label: 'Apple Music', href: 'https://music.apple.com/us/search?term=The%20Red%20Red%20Velvet' } },
    { title: 'The Story Thief (偷故事的人)', artist: 'aMEI (张惠妹)', year: 2017, color: '#3b3935', ink: '#e7c9a5', cover: 'https://is1-ssl.mzstatic.com/image/thumb/Music211/v4/4a/ea/32/4aea3283-2bcf-c075-ad2d-c48bf6e19dcd/cover.jpg/600x600bb.jpg', preview: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/8d/6f/4b/8d6f4b16-ce51-36a4-8dac-7ab8509263c7/mzaf_4423753190257538087.plus.aac.p.m4a', tracks: ['Full Name (連名帶姓)'], link: { label: 'Apple Music', href: 'https://music.apple.com/us/search?term=%E9%80%A3%E5%90%8D%E5%B8%B6%E5%A7%93%20%E5%BC%B5%E6%83%A0%E5%A6%B9' } },
    { title: 'What is Love?', artist: 'TWICE', year: 2018, color: '#efb2c2', cover: 'https://is1-ssl.mzstatic.com/image/thumb/Music125/v4/7e/41/69/7e4169e8-8358-27ff-66b4-1564ec800abd/00602508875137_Cover.jpg/600x600bb.jpg', preview: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/11/29/e2/1129e2b9-2d59-c3bf-9242-982aa012cb95/mzaf_2107069738025586373.plus.aac.p.m4a', tracks: ['What is Love?'], link: { label: 'Apple Music', href: 'https://music.apple.com/us/search?term=What%20is%20Love%20TWICE' } },
    { title: 'universe', artist: 'thủy', year: 2021, color: '#c5dcc0', cover: 'https://is1-ssl.mzstatic.com/image/thumb/Music114/v4/66/83/8b/66838b5f-cc3f-b7e7-33d7-df517ee65f26/810061611363-0-0.jpg/600x600bb.jpg', preview: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/4a/7a/66/4a7a6604-0ced-d31c-8990-e1490c986930/mzaf_15096902841176546627.plus.aac.p.m4a', tracks: ['universe'], link: { label: 'Apple Music', href: 'https://music.apple.com/us/search?term=universe%20th%E1%BB%A7y' } },
    { title: 'LOVE ALL SERVE ALL', artist: 'Fujii Kaze (藤井風)', year: 2022, color: '#fbf8f1', cover: 'https://is1-ssl.mzstatic.com/image/thumb/Music126/v4/85/2e/2b/852e2b6c-93ec-806a-95b2-8f5eda2f775c/22UMGIM18886.rgb.jpg/600x600bb.jpg', preview: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/b7/f1/4c/b7f14c16-6b63-e25c-eb74-914447a65d04/mzaf_2233933937565397823.plus.aac.p.m4a', tracks: ['Garden'], link: { label: 'Apple Music', href: 'https://music.apple.com/us/search?term=LOVE%20ALL%20SERVE%20ALL%20Fujii%20Kaze' } },
    { title: 'Ditto', artist: 'NewJeans', year: 2022, color: '#f4efe6', cover: 'https://is1-ssl.mzstatic.com/image/thumb/Music112/v4/f6/29/42/f629426e-92fe-535c-cbe4-76e70850819b/196922287107_Cover.jpg/600x600bb.jpg', preview: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/85/72/66/8572665a-d35f-ce5d-43c5-9ae4b69b4b46/mzaf_2317272666428796662.plus.aac.p.m4a', tracks: ['Ditto'], link: { label: 'Apple Music', href: 'https://music.apple.com/us/search?term=Ditto%20NewJeans' } },
    { title: 'Love Is Better the Second Time Around', artist: 'Erina Koyama (小山絵里奈)', year: 2024, color: '#8f9e86', ink: '#fbf6ee', cover: 'https://is1-ssl.mzstatic.com/image/thumb/Music221/v4/09/ca/af/09caafc8-4842-aee8-db53-0e3306e225ad/PA00139136_0_187024_jacket.jpg/600x600bb.jpg', preview: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/cd/56/a0/cd56a00c-a030-51ab-cd9b-388c7d53bc90/mzaf_8137682650175383120.plus.aac.p.m4a', tracks: ['Love Is Better the Second Time Around'], link: { label: 'Apple Music', href: 'https://music.apple.com/us/search?term=Love%20Is%20Better%20the%20Second%20Time%20Around%20Erina%20Koyama' } },
  ],
}

// ---------- Switch: docked by the computer ----------
export type Game = {
  title: string
  // hours played, or a status like "100% complete"
  hours?: string
  note?: string
  // a square cover drawn on the computer screen's home menu, optional
  img?: string
  // a tile colour for the screen when there is no cover
  color?: string
}

export const games: { intro: string; friendCode?: string; list: Game[]; extras?: { title: string; note?: string }[] } = {
  intro: 'The games I have sunk the most hours into on my Switch.',
  list: [
    { title: 'Animal Crossing: New Horizons', img: 'games/animal-crossing.jpg', hours: '205+ h', color: '#8fc9a3' },
    { title: 'Super Mario Maker 2', img: 'games/mario-maker-2.jpg', hours: '50+ h', color: '#f2a65a' },
    { title: 'Story of Seasons: Friends of Mineral Town', img: 'games/mineral-town.jpg', hours: '45+ h', color: '#b9d48a' },
    { title: 'Tomodachi Life: Living the Dream', img: 'games/tomodachi.jpg', hours: '41+ h', color: '#f3cf5a' },
    { title: 'Mario Kart 8 Deluxe', img: 'games/mario-kart-8.jpg', hours: '29+ h', color: '#e5534b' },
    { title: 'Doraemon Dorayaki Shop Story', img: 'games/doraemon.jpg', hours: '23+ h', color: '#6fb6e8' },
    { title: 'Fall Guys', img: 'games/fall-guys.jpg', hours: '16+ h', color: '#f2a1c4' },
    { title: 'Super Mario Party', img: 'games/super-mario-party.jpg', hours: '12+ h', color: '#a98fd6' },
  ],
}
