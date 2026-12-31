/* Home story — blocks below the portrait. gap: line | contact; br breaks inside a block. */

import { contact } from './identity'

const TURA = 'https://apps.apple.com/us/app/tura-travel-friends-nearby/id6757626507'
const byId = (id) => contact.secondary.find((l) => l.id === id).href

export const homeStory = [
  { segments: ["i'm currently 22 y/o, and haven't acheived any kind of big or notable achievements yet. "] },
  { segments: ['but still, this is how my short story goes: '] },
  {
    gap: 'line',
    segments: [
      'during my early teens i was very much into breaking electronic things, making simple electronic toys, and playing with fire and explosives. once i made a small bomb and blasted it in the backyard of our school with my boys, while i was in 5th grade. ',
      { br: true },
      'i never learned programming actually, i was mostly into playing video games in a computer. ',
      'in 8th grade i made a small mobile game by entirely copying codes(my pc was broke at that point, so i did everything through an android phone).',
      { br: true },
      'in highschool, we(me+3 classmates) got into science fair competition of Nepal Military, where we tried to make a special drone that can be useful in disasters. we made designs ready on how we\'ll do that. then Covid-19 hit at that same time, then they closed that program. i really don\'t know if we would\'ve made that drone, since none of us had any programming experiences, but still we, atleast I, had gung-ho mindset. ',
      { br: true },
      'i used to have lot of ideas about apps,websites,softwares that i felt i can make a big business out of, but i didn\'t knew programming much. so, right after highschool, in early 2022, i started to seriously learn programming. ChatGPT wasn\'t released yet, so it was Pre-AI era, and it was hard. ',
      { br: true },
      'at first i was making my own projects, while seeking for paid-internship so that i could learn-and-earn at the same time, but ofcourse that didn\'t happened. ',
      'So i got into freelancing. At first it was super hard, but thankfully after a while found some clients.',
    ],
  },
  {
    gap: 'line',
    segments: [
      'then regarding my "things" that i made for people to use. ',
      'At first it was ',
      { link: 'Roomapp', href: 'https://github.com/imsandarva/Roomapp', external: true },
      ', a website through which people can share data and files instantly on the same network, without needing any contact info like number or email. I only got 112 users for this, mostly from Nepal, few from India, and more few from USA. This was in 2024.',
    ],
  },
  {
    gap: 'line',
    segments: [
      'then in 2025, i started to work on a travel app idea of mine, which eventually became ',
      { link: 'Tura', href: TURA, external: true },
      ' . it was super hard jouney for me here. i was insanely determined, most determined i had ever been in my life, to make this product a hit, and eventually a great startup. but life is very unpredictable, and out of nowhere, i was hit by a medical emergency. this recovery took soo long. soo long that i decided, okay this is it. DONE. perhaps this is a time to shutdown Tura. and focus on the next chapter of my life. I didn\'t do any marketing things, but still managed to bring few users to use this product. In less than 3 months Tura had 686 total users, from 65 different nationalities. 4 paying users. and still many people were using it daily, till its last day. At peak, DAU was 52.',
    ],
  },
  {
    gap: 'line',
    segments: ["and currently i'm working on freelancing projects as a Product Engineer."],
  },
  {
    gap: 'contact',
    segments: [
      'you can email me at ',
      { link: contact.email, href: `mailto:${contact.email}` },
    ],
  },
  { segments: ['here are my social links:'] },
  {
    segments: [
      { link: 'instagram', href: byId('instagram'), external: true },
      ', ',
      { link: 'twitter', href: byId('twitter'), external: true },
      ', ',
      { link: 'github', href: byId('github'), external: true },
      ', ',
      { link: 'pinterest', href: contact.pinterest.href, external: true },
      ', ',
      { link: 'linkedin', href: byId('linkedin'), external: true },
    ],
  },
]