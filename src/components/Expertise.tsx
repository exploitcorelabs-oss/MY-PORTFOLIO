import { AppWindow, BrainCircuit, Code, Compass, Server, ShieldCheck } from 'lucide-react';
import { Reveal } from './ui/Reveal';

const AREAS = [
  { icon: Code, title: 'Software Development', text: 'Custom software, built in clear stages and documented for whoever maintains it next.' },
  { icon: ShieldCheck, title: 'Cybersecurity Research', text: 'Studying how systems fail, building security tooling, and testing only with permission.' },
  { icon: AppWindow, title: 'Web Application Development', text: 'Fast, accessible interfaces backed by well-structured data and access rules.' },
  { icon: Server, title: 'Infrastructure and Systems', text: 'Linux servers, containers and deployments that are understandable and repeatable.' },
  { icon: BrainCircuit, title: 'AI and Emerging Technologies', text: 'Running models locally and connecting them to useful, everyday workflows.' },
  { icon: Compass, title: 'Technical Consulting', text: 'Straight answers on technical decisions, before they become expensive.' },
];

export function Expertise() {
  return (
    <ul className="grid border-t border-line sm:grid-cols-2 lg:grid-cols-3">
      {AREAS.map(({ icon: Icon, title, text }, i) => (
        <li
          key={title}
          className="group relative border-b border-line sm:border-l sm:[&:nth-child(2n+1)]:border-l-0 lg:border-l! lg:[&:nth-child(3n+1)]:border-l-0!"
        >
          <span
            aria-hidden
            className="absolute inset-x-0 -top-px h-px origin-left scale-x-0 bg-accent transition-transform duration-700 ease-out-expo group-hover:scale-x-100"
          />
          <Reveal order={i % 3} className="flex h-full flex-col py-9 sm:px-8 lg:py-12">
            <Icon
              className="size-9 text-accent transition-transform duration-500 ease-out-expo group-hover:-translate-y-1"
              strokeWidth={1.25}
              aria-hidden
            />
            <h3 className="mt-10 text-[1.45rem] leading-tight tracking-tight lg:mt-16">{title}</h3>
            <p className="mt-3 text-mute">{text}</p>
          </Reveal>
        </li>
      ))}
    </ul>
  );
}
