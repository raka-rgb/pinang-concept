import { useEffect } from 'react';
import type { Size } from './data';
import { go, useRoute, useStore } from './store';
import { Checkout, Home, Onboarding, OrderDetail, Orders, Profile, ProductPage, Saved, Search, SizeGuide } from './shopper';
import { Calendar, Catalog, SellerOrders } from './seller';
import { Garment, Toasts } from './ui';

function Landing() {
  return (
    <div className="landing">
      <header><span className="logo-mark">p</span><b>pinang</b></header>
      <div className="landing-intro">
        <div>
          <h1>Sewa dan beli busana pernikahan, <em>mulai dari tanggal acara.</em></h1>
          <p className="lead">Concept project by Raka Ammarputra. Two sides of one marketplace that share the same data: try an order in the shopper app, then see it land in the boutique's calendar.</p>
        </div>
        <figure className="scene-cast"><img className="landing-scene" src={`${import.meta.env.BASE_URL}characters/new-scene.webp`} alt="" width={1200} height={675} /><img className="scene-cast__pose" src={`${import.meta.env.BASE_URL}characters/new-pose.webp`} alt="" width={435} height={724} /></figure>
      </div>
      <div className="land-cards">
        <a className="land-card" href="#/app/home"><Garment p={{ id: 'a', kind: 'kebaya', color: '#F3E9D8', accent: '#7A1F2B' }} /><div><b>Aplikasi pembeli</b><span>Mobile app · search by event date, size fit, rent or buy, deposit shown upfront</span></div></a>
        <a className="land-card" href="#/seller/calendar"><Garment p={{ id: 'b', kind: 'beskap', color: '#2B2524', accent: '#C9A96E' }} /><div><b>Dashboard butik</b><span>Web · availability calendar, offline bookings, fitting to return check and deposit refund</span></div></a>
      </div>
      <p className="tiny">All boutiques, people and prices are sample data. Garments are drawn illustrations, not photos.</p>
    </div>
  );
}

export default function App() {
  const { parts, query } = useRoute();
  const { db } = useStore();
  const [side, page, a, b, c] = parts;
  useEffect(() => { if (side === 'app' && !db.profile.onboarded && page !== 'onboarding') go('#/app/onboarding'); }, [side, page, db.profile.onboarded]);
  useEffect(() => { document.title = side === 'seller' ? 'Pinang · Butik' : side === 'app' ? 'Pinang' : 'Pinang · concept project'; }, [side]);
  let view;
  if (side === 'app') {
    view = page === 'onboarding' ? <OnboardingFrame /> : page === 'search' ? <Search key={query.toString()} query={query} /> : page === 'product' ? <ProductPage key={a} id={a} /> : page === 'size' ? <SizeGuide />
      : page === 'checkout' ? <Checkout id={a} size={b as Size} mode={c as 'rent' | 'buy'} /> : page === 'orders' ? <Orders /> : page === 'order' ? <OrderDetail id={a} /> : page === 'saved' ? <Saved /> : page === 'profile' ? <Profile /> : <Home />;
  } else if (side === 'seller') {
    view = page === 'orders' ? <SellerOrders key={query.get('o') ?? ''} open={query.get('o') ?? undefined} /> : page === 'catalog' ? <Catalog /> : <Calendar />;
  } else view = <Landing />;
  return <>{view}<Toasts /></>;
}

function OnboardingFrame() {
  return (
    <div className="stage"><aside className="stage-note"><a className="back-link" href="#/">← Pinang</a><h2>Aplikasi pembeli</h2><p>Onboarding menanyakan tanggal acara dulu, karena itu yang menentukan busana mana yang benar-benar bisa disewa.</p></aside>
      <div className="phone"><div className="phone-bar"><span>9:41</span><span className="phone-notch" /><span>5G ▮</span></div><div className="phone-scroll"><Onboarding /></div></div></div>
  );
}
