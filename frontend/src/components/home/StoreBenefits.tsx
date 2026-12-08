// Homepage value-proposition strip highlighting warranty, delivery coverage, returns, and support.
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faHeadset,
  faRotateLeft,
  faShieldHalved,
  faTruckFast,
  type IconDefinition,
} from "@fortawesome/free-solid-svg-icons";

interface BenefitItem {
  icon: IconDefinition;
  title: string;
  description: string;
}

const BENEFITS: BenefitItem[] = [
  {
    icon: faShieldHalved,
    title: "Authentic Hardware",
    description:
      "Verified real-world electronics with full technical specifications and manufacturer warranty coverage.",
  },
  {
    icon: faTruckFast,
    title: "Pan-India Dispatch",
    description:
      "Reliable insured delivery to Indian PIN codes with clear standard and express shipping options.",
  },
  {
    icon: faRotateLeft,
    title: "Easy Replacement",
    description:
      "Hassle-free 7-day replacement guarantee for transit damage or hardware defects.",
  },
  {
    icon: faHeadset,
    title: "Dedicated Support",
    description:
      "Knowledgeable product guidance for workstation setups, compatibility, and order queries.",
  },
];

export function StoreBenefits() {
  return (
    <section className="border-t border-border bg-background">
      <div className="mx-auto max-w-[1440px] px-4 py-16 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {BENEFITS.map((benefit) => (
            <div
              key={benefit.title}
              className="rounded-xl border border-border bg-surface p-6 transition-all duration-200 ease-out hover:-translate-y-0.5 hover:border-primary/60 hover:shadow-md motion-reduce:transform-none"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-brand/10 text-accent">
                <FontAwesomeIcon icon={benefit.icon} className="text-lg" aria-hidden="true" />
              </div>
              <h3 className="mt-4 font-heading text-base font-semibold text-primary">
                {benefit.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-secondary">
                {benefit.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
