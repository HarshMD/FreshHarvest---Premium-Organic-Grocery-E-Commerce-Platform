import React from 'react';

const STEPS = ['Order Placed', 'Processing', 'Out for Delivery', 'Delivered'];

export default function OrderTimeline({ currentStatus, timeline = [] }) {
  const activeIndex = STEPS.indexOf(currentStatus);

  return (
    <div className="py-md px-sm">
      <div className="flex flex-col md:flex-row items-center justify-between relative gap-lg">
        {/* Horizontal Line connector (Visible on Desktop) */}
        <div className="absolute top-1/2 left-0 right-0 h-1 bg-outline-variant/30 -translate-y-1/2 hidden md:block z-0" />
        <div
          className="absolute top-1/2 left-0 h-1 bg-primary -translate-y-1/2 hidden md:block z-0 transition-all duration-500"
          style={{ width: `${(activeIndex / (STEPS.length - 1)) * 100}%` }}
        />

        {STEPS.map((step, idx) => {
          const isCompleted = idx <= activeIndex;
          const isCurrent = idx === activeIndex;
          const timelineItem = timeline.find((item) => item.status === step);

          let stepIcon = 'list_alt';
          if (step === 'Order Placed') stepIcon = 'shopping_cart';
          else if (step === 'Processing') stepIcon = 'nest_multi_room';
          else if (step === 'Out for Delivery') stepIcon = 'local_shipping';
          else if (step === 'Delivered') stepIcon = 'done_all';

          return (
            <div key={step} className="flex md:flex-col items-center gap-md md:gap-sm relative z-10 w-full md:w-auto">
              <div
                className={`w-12 h-12 rounded-full flex items-center justify-center transition-all duration-300 ${
                  isCompleted
                    ? 'bg-primary text-on-primary shadow-md scale-110'
                    : 'bg-surface border-2 border-outline-variant text-on-surface-variant'
                }`}
              >
                <span className={`material-symbols-outlined ${isCompleted ? 'icon-fill' : ''}`}>{stepIcon}</span>
              </div>
              <div className="flex flex-col md:items-center text-left md:text-center">
                <span
                  className={`font-label-md text-label-md transition-colors ${
                    isCurrent ? 'text-primary font-bold' : isCompleted ? 'text-on-surface' : 'text-outline'
                  }`}
                >
                  {step}
                </span>
                {timelineItem ? (
                  <span className="text-[11px] text-on-surface-variant mt-0.5">
                    {new Date(timelineItem.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                ) : (
                  <span className="text-[11px] text-outline mt-0.5">Pending</span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
