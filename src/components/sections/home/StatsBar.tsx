
"use client";

import { useEffect, useState } from "react";
import { useDeferredActivation } from "@/hooks";
import { getStats } from "@/services/home.service";
import type { StatItem } from "@/types/home.types";

export default function StatsBar() {
  const [stats, setStats] = useState<StatItem[]>([]);
  const [loading, setLoading] = useState(true);
  const shouldFetch = useDeferredActivation(400);

  useEffect(() => {
    if (!shouldFetch) return;
    let isMounted = true;

    const fetchStats = async () => {
      try {
        const response = await getStats();

        if (isMounted && response.success && Array.isArray(response.data)) {
          const activeStats = response.data
            .filter((item) => item.is_active)
            .sort((a, b) => a.sort_order - b.sort_order);

          setStats(activeStats);
        }
      } catch (error) {
        console.error("Failed to fetch stats:", error);
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchStats();

    return () => {
      isMounted = false;
    };
  }, [shouldFetch]);

  if (loading || stats.length === 0) return null;

  return (
    <section className="relative py-10 overflow-hidden text-white">

      {/* Existing Background */}
      <div className="absolute inset-0">
        <img
          src="/images/campus-building.jpg"
          alt="School Campus"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-[#031127]/75" />
      </div>

      {/* Dynamic Stats */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 lg:gap-8">

          {stats.map((stat) => (
            <div
              key={stat.id}
              className="flex flex-col items-center text-center px-4 py-8 rounded-xl sm:rounded-2xl bg-white/[0.08] backdrop-blur-md border border-white/20 shadow-xl"
            >
              <i
                className={`${stat.icon} text-3xl sm:text-4xl mb-3`}
                style={{ color: stat.color }}
              />

              <div className="text-3xl sm:text-4xl font-black text-white">
                {stat.value}
              </div>

              <div className="text-xs sm:text-sm font-semibold text-slate-200 mt-2">
                {stat.title}
              </div>
            </div>
          ))}

        </div>
      </div>
    </section>
  );
}
