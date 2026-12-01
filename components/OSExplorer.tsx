'use client';

import { useRef, useState } from 'react';

const features = [
  { id: 'see', label: '01 / See', eyebrow: 'MULTIMODAL VISION', title: 'A better view of what’s cooking.', body: 'Your phone’s camera gives Lommi a view of the prep. We’re combining visual understanding with your input to recognize ingredients, follow the process, and make helpful suggestions.', note: 'You review the ingredients. Lommi helps connect the dots.', visual: ['Tomatoes', 'Fresh herbs', 'Something good taking shape'] },
  { id: 'talk', label: '02 / Talk', eyebrow: 'CONTEXTUAL VOICE', title: 'Good conversation. Hands free.', body: 'Ask about a substitution, work through the next step, or put on your favorite cooking playlist. We’re designing a companion that keeps the conversation connected to the meal.', note: 'Music services and voice features are in development.', visual: ['“What can I use instead?”', 'A helpful next step', 'Your kitchen, your soundtrack'] },
  { id: 'imagine', label: '03 / Imagine', eyebrow: 'GENERATIVE INTELLIGENCE', title: 'A little inspiration, made visual.', body: 'Cutting-edge image generation can turn an idea into something you can see. We’re exploring visual recipe inspiration and plating ideas alongside food and recipe knowledge.', note: 'Generated images are inspiration, not evidence of nutrition.', visual: ['An idea for tonight', 'A new way to plate it', 'From possibility to your plate'] },
  { id: 'connect', label: '04 / Connect', eyebrow: 'PERSONAL FOOD CONTEXT', title: 'The meal ends. The insight stays.', body: 'Review an estimated meal breakdown, adjust portions, and build a clearer picture of your eating habits. Optional connections to health apps are on our roadmap, always with your permission.', note: 'Integrations and supported platforms are not yet announced.', visual: ['Ingredients + portions', 'Your reviewed meal estimate', 'Your habits, over time'] },
];

export function OSExplorer() {
  const [active, setActive] = useState(0);
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const feature = features[active];
  return <div className="os-explorer">
    <div className="os-tabs" role="tablist" aria-label="Explore Lommi OS">
      {features.map((item, index) => <button key={item.id} ref={el => { buttons.current[index] = el; }} id={`tab-${item.id}`} role="tab" aria-selected={active === index} aria-controls={`panel-${item.id}`} tabIndex={active === index ? 0 : -1} onClick={() => setActive(index)} onKeyDown={event => {
        let next = active;
        if (event.key === 'ArrowRight') next = (active + 1) % features.length;
        else if (event.key === 'ArrowLeft') next = (active - 1 + features.length) % features.length;
        else if (event.key === 'Home') next = 0;
        else if (event.key === 'End') next = features.length - 1;
        else return;
        event.preventDefault(); setActive(next); buttons.current[next]?.focus();
      }}>{item.label}</button>)}
    </div>
    <div key={feature.id} className="os-panel" id={`panel-${feature.id}`} role="tabpanel" aria-labelledby={`tab-${feature.id}`} tabIndex={0}>
      <div className="os-panel-copy"><p className="eyebrow">{feature.eyebrow}</p><h3>{feature.title}</h3><p>{feature.body}</p><p className="os-note">{feature.note}</p></div>
      <div className={`os-visual visual-${feature.id}`} aria-hidden="true"><div className="orbit orbit-one" /><div className="orbit orbit-two" /><div className="os-core"><img src="/brand/lommi-symbol-ivory.svg" alt="" width="80" height="80" /></div><span className="signal signal-one">{feature.visual[0]}</span><span className="signal signal-two">{feature.visual[1]}</span><span className="signal signal-three">{feature.visual[2]}</span><span className="visual-caption">LOMMI OS / CONCEPT</span></div>
    </div>
  </div>;
}
