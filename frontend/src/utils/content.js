import {
  HeartHandshake,
  Mic2,
  Sparkles,
  UsersRound,
  BookOpen,
  UserRound,
} from 'lucide-react'
import { images } from './images.js'

export const ministries = [
{
slug: 'youth',
to: '/ministries/youth',
title: 'Youth Ministry',
eyebrow: 'Next Generation',
icon: Sparkles,
image: images.community,
summary:
'Mentoring young people into resilient faith through discipleship, fellowship, worship, and service.',
description:
'Our Youth Ministry walks alongside teenagers and young adults as they build a grounded, personal faith in Jesus Christ. Through honest conversations in Scripture, vibrant worship, mentorship, and practical service, young people discover their calling and grow together in community.',
location: 'Main Sanctuary & Youth Hall',
gallery: [
{
src: '/youth-ministry-1.jpg',
alt: 'Bethesda Temple Youth Ministry worship team group portrait',
},
{
src: '/youth-ministry-2.jpg',
alt: 'Youth Ministry team gathered together in fellowship',
},
{
src: '/youth-ministry-3.jpg',
alt: 'Youth Ministry leading worship and praise on stage',
},
],
highlights: [
'Interactive Bible study and relevant life-application discussions',
'Youth-led worship, prayer nights, and creative arts',
'Mentorship and leadership development with trusted leaders',
'Fellowship gatherings, retreats, and community service projects',
],
},
{
slug: 'village-outreach',
to: '/ministries/village-outreach',
title: 'Village Outreach Ministry',
eyebrow: 'Community & Compassion',
icon: HeartHandshake,
image: images.volunteers,
summary:
'Sharing God’s love through evangelism, community support, outreach programs, and compassionate service in surrounding villages.',
description:
'Our Village Outreach Ministry extends the compassion of Christ beyond our church walls into surrounding rural communities. Teams visit nearby villages to share the Gospel, pray with families, distribute essentials, and build lasting relationships of hope and care.',
location: 'Surrounding Villages around Belagavi',
gallery: [
{
src: '/village-outreach-1.jpg',
alt: 'Bethesda Temple Village Outreach Ministry gathering with families',
},
{
src: '/village-outreach-2.jpg',
alt: 'Pastoral visitation and community care during Village Outreach',
},
],
highlights: [
'Gospel proclamation, personal prayer, and pastoral visitation',
'Practical family support, food drives, and community care',
'Medical and educational assistance initiatives',
'Equipping and training local outreach volunteers',
],
},
{
slug: 'sunday-school',
to: '/ministries/sunday-school',
title: 'Sunday School',
eyebrow: 'Children & Families',
icon: BookOpen,
image: images.worshipHall,
summary:
'Providing engaging biblical education and spiritual formation for children in a safe and nurturing environment.',
description:
'Our Sunday School is dedicated to helping children know the love of Jesus and understand the Bible in joyful, age-appropriate ways. Through storytelling, songs, memory verses, and creative activities, children learn foundational truths of faith in a safe, welcoming setting.',
location: 'Children’s Classrooms, Bethesda Temple',
gallery: [
{
src: '/sunday-school-1.jpg',
alt: 'Sunday School children in their classroom at Bethesda Temple',
},
{
src: '/sunday-school-2.jpg',
alt: 'Children participating in a special Sunday School celebration',
},
{
src: '/sunday-school-3.jpg',
alt: 'Vacation Bible School graduation celebration with Sunday School children',
},
{
src: '/sunday-school-4.jpg',
alt: 'Pastor with Sunday School children seated together in fellowship',
},
],
highlights: [
'Age-appropriate Bible lessons, storytelling, and memory verses',
'Joyful worship songs, crafts, and interactive learning',
'Trained, background-checked teachers with clear pastoral oversight',
'Partnering with parents to nurture faith at home',
],
},
{
slug: 'men-women',
to: '/ministries/men-women',
title: "Women's & Men's Ministry",
eyebrow: 'Fellowship & Discipleship',
icon: UserRound,
image: images.prayer,
summary:
'Encouraging spiritual growth, fellowship, mentoring, prayer, and mutual support among men and women.',
description:
"Our Women's & Men's Ministry creates dedicated spaces for adults to grow deeper in Scripture, strengthen their families, and support one another through every season of life. Through prayer circles, discipleship groups, and mentoring, believers are equipped to live out their faith daily.",
location: 'Prayer Chapel & Fellowship Hall',
gallery: [
{
src: '/men-women-1.jpg',
alt: "Bethesda Temple Men's Ministry group portrait",
},
{
src: '/men-women-2.jpg',
alt: "Women's & Men's Ministry fellowship gathering",
},
{
src: '/men-women-3.jpg',
alt: 'Church men and women gathered together in fellowship',
},
{
src: '/men-women-4.jpg',
alt: "Bethesda Temple Women's Ministry group portrait",
},
],
highlights: [
'Dedicated women’s and men’s Bible study and prayer circles',
'Intergenerational mentoring and family encouragement',
'Mutual care, hospital visitation, and practical support',
'Special seasonal conferences and fellowship meals',
],
},
]

export const sermons = [
{
title: 'Still Waters for a Restless Heart',
speaker: 'Pastor Daniel Mathew',
date: '2026-05-17',
passage: 'Psalm 23',
image: images.prayer,
},
{
title: 'A House Filled With Mercy',
speaker: 'Pastor Miriam John',
date: '2026-05-10',
passage: 'Luke 15',
image: images.interior,
},
{
title: 'Faith That Welcomes the City',
speaker: 'Pastor Daniel Mathew',
date: '2026-05-03',
passage: 'Matthew 5:14-16',
image: images.community,
},
]

export const events = [
{
title: 'Sunday Worship Gathering',
date: '2026-05-24T09:30:00+05:30',
location: 'Main Sanctuary',
image: images.worshipHall,
},
{
title: 'Village Outreach Program',
date: '2026-06-06T08:00:00+05:30',
location: 'Community Outreach Center',
image: images.volunteers,
},
{
title: 'Night of Worship and Prayer',
date: '2026-06-12T18:30:00+05:30',
location: 'Prayer Chapel',
image: images.choir,
},
]

export const quotes = [
'Peace I leave with you; my peace I give to you.',
'The Lord is my shepherd; I shall not want.',
'Let the word of Christ dwell in you richly.',
]

export const adminModules = [
{ label: 'Manage Sermons', to: '/admin/sermons', stat: '42', icon: Mic2 },
{ label: 'Manage Events', to: '/admin/events', stat: '11', icon: Sparkles },
{ label: 'Gallery Assets', to: '/admin/gallery', stat: '128', icon: UsersRound },
{ label: 'Prayer Requests', to: '/admin/prayer-requests', stat: '24', icon: HeartHandshake },
]
