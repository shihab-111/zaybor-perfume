import { Truck, Banknote } from 'lucide-react';

export default function AnnouncementBar() {
  return (
    <div className="bg-leaf-deep text-white">
      <div className="wrap flex min-h-9 flex-wrap items-center justify-center gap-x-6 gap-y-0.5 py-1.5 text-center text-[11.5px] leading-snug sm:py-0 sm:text-[13px]">
        <p className="flex items-center gap-2">
          <Banknote size={14} className="shrink-0" />
          <span className="sm:hidden">Complimentary 2 ml sample with every flacon</span>
          <span className="hidden sm:inline">Complimentary 2 ml sample vial with every flacon — cash on delivery available</span>
        </p>
        <p className="hidden items-center gap-2 whitespace-nowrap border-l border-white/25 pl-6 md:flex">
          <Truck size={14} className="shrink-0" />
          Free delivery over ৳2,000 across Dhaka
        </p>
      </div>
    </div>
  );
}
