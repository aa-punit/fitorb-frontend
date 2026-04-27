import { Check, Zap, Star } from 'lucide-react';
import AppLayout from '../components/AppLayout';
import { Link } from 'react-router-dom';

const plans = [
  {
    name: 'Basic', price: 'Free', period: '',
    desc: 'Perfect for getting started with your fitness journey.',
    badge: null,
    features: ['Basic workout tracking','Standard diet plans','Daily step counter','Basic mental wellness games','Community access'],
    cta: 'Current Plan',
    ctaClass: 'btn-ghost w-full py-3.5',
    highlight: false,
  },
  {
    name: 'Pro', price: '₹799', period: '/mo',
    desc: 'Everything you need to reach your goals faster with AI coaching.',
    badge: 'Most Popular',
    features: ['Everything in Basic','Personalised AI workout plans','Advanced macro tracking','Full access to all brain games','Detailed analytics & history','Priority support'],
    cta: 'Upgrade to Pro',
    ctaClass: 'btn-primary w-full py-3.5',
    highlight: true,
  },
  {
    name: 'Elite', price: '₹1,599', period: '/mo',
    desc: 'Maximum results with 1-on-1 expert guidance.',
    badge: null,
    features: ['Everything in Pro','Weekly 1-on-1 coaching','Custom meal prep recipes','Advanced biometric sync','Exclusive elite challenges','Dedicated nutritionist'],
    cta: 'Get Elite',
    ctaClass: 'btn-ghost w-full py-3.5',
    highlight: false,
  },
];

const PlansPage = () => (
  <AppLayout>
    <div className="max-w-5xl mx-auto space-y-12 animate-slide-up">

      {/* Header */}
      <div className="text-center max-w-2xl mx-auto">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border mb-6"
          style={{background:'rgba(99,102,241,.1)', borderColor:'rgba(99,102,241,.25)'}}>
          <Zap size={13} className="text-indigo-400" />
          <span className="text-indigo-300 text-xs font-bold tracking-wider uppercase">Pricing Plans</span>
        </div>
        <h1 className="text-4xl md:text-5xl font-black text-white font-display leading-tight mb-4">
          Choose Your <span className="text-gradient-brand">Journey</span>
        </h1>
        <p className="text-slate-400 text-lg">
          Unlock your full potential with a plan built around your goals.
        </p>
      </div>

      {/* Cards */}
      <div className="grid md:grid-cols-3 gap-6">
        {plans.map((plan) => (
          <div
            key={plan.name}
            className={`relative rounded-3xl p-8 flex flex-col transition-all duration-300 hover:-translate-y-2 ${
              plan.highlight
                ? 'border-2 border-indigo-500 shadow-2xl shadow-indigo-500/15'
                : 'card'
            }`}
            style={plan.highlight ? {background:'var(--color-surface-2)'} : undefined}
          >
            {plan.badge && (
              <div className="absolute -top-4 left-1/2 -translate-x-1/2 inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-gradient-brand text-white text-xs font-black shadow-lg shadow-indigo-500/30">
                <Star size={11} fill="currentColor" /> {plan.badge}
              </div>
            )}

            <div className="mb-6">
              <h3 className="text-xl font-black text-white font-display mb-1">{plan.name}</h3>
              <p className="text-xs text-slate-500 h-8 leading-relaxed">{plan.desc}</p>
            </div>

            <div className="mb-8 flex items-baseline gap-1">
              <span className="text-5xl font-black text-white font-display">{plan.price}</span>
              {plan.period && <span className="text-slate-400 font-semibold">{plan.period}</span>}
            </div>

            <ul className="space-y-3 mb-8 flex-1">
              {plan.features.map(f => (
                <li key={f} className="flex items-start gap-3 text-sm text-slate-300">
                  <div className={`mt-0.5 rounded-full p-0.5 flex-shrink-0 ${plan.highlight ? 'bg-indigo-500/20 text-indigo-400' : 'bg-emerald-500/20 text-emerald-400'}`}>
                    <Check size={12} strokeWidth={3} />
                  </div>
                  {f}
                </li>
              ))}
            </ul>

            <button className={plan.ctaClass}>{plan.cta}</button>
          </div>
        ))}
      </div>

      {/* Bottom note */}
      <p className="text-center text-sm text-slate-500">
        All plans include a 14-day free trial. Cancel anytime. No hidden fees.
      </p>
    </div>
  </AppLayout>
);

export default PlansPage;
