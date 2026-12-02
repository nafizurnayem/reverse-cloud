/* From Uiverse.io by ParasSalunke - https://uiverse.io/ParasSalunke/perfect-baboon-50
MIT License, Copyright (c) ParasSalunke (Paras Nitin Salunke) */
import { Star } from "lucide-react";
import type { PublicReviewItem } from "@/lib/reviews-catalog";
import styles from "./services-review-ring.module.css";

export function ServicesReviews({ reviews }: { reviews: PublicReviewItem[] }) {
  return (
    <section className={styles.section} aria-labelledby="services-reviews-title">
      <h2 id="services-reviews-title" className={styles.heading}>What Our Partners Are Saying</h2>
      <div className={styles.grid}>
        {reviews.map((review) => (
          <figure key={review.id} className={`${styles.card} group relative overflow-hidden rounded-2xl bg-white px-6 pb-10 pt-12 shadow-2xl ring-1 ring-gray-900/5 transition-all duration-500 hover:scale-105`}>
            <span aria-hidden="true" className="absolute left-0 top-0 z-0 h-32 w-32 rounded-full bg-gradient-to-r from-purple-500 to-blue-500 opacity-75 transition-transform duration-500 group-hover:scale-[20]" />
            <div className="relative z-10 flex h-full flex-col">
              <span aria-hidden="true" className="grid h-24 w-24 shrink-0 place-items-center rounded-full bg-gradient-to-r from-purple-500 to-blue-500 transition-all duration-500 group-hover:from-pink-500 group-hover:to-yellow-500">
                <svg className="h-12 w-12 text-white" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24" fill="none">
                  <path d="M8.625 9.75a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H8.25m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H12m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0h-.375m-13.5 3.01c0 1.6 1.123 2.994 2.707 3.227 1.087.16 2.185.283 3.293.369V21l4.184-4.183a1.14 1.14 0 01.778-.332 48.294 48.294 0 005.83-.498c1.585-.233 2.708-1.626 2.708-3.228V6.741c0-1.602-1.123-2.995-2.707-3.228A48.394 48.394 0 0012 3c-2.392 0-4.744.175-7.043.513C3.373 3.746 2.25 5.14 2.25 6.741v6.018z" strokeLinejoin="round" strokeLinecap="round" />
                </svg>
              </span>
              <div className="mt-6 flex items-center gap-3" role="img" aria-label={`${review.rating} out of 5 stars`}>
                <span className="flex gap-1" aria-hidden="true">
                  {Array.from({ length: 5 }, (_, index) => (
                    <span key={index} className="relative block h-5 w-5">
                      <Star className="absolute h-5 w-5 text-gray-300 group-hover:text-white/40" />
                      <span className="absolute inset-y-0 left-0 overflow-hidden" style={{ width: `${Math.max(0, Math.min(1, review.rating - index)) * 100}%` }}>
                        <Star className="h-5 w-5 fill-amber-400 text-amber-400" />
                      </span>
                    </span>
                  ))}
                </span>
                <span aria-hidden="true" className="text-sm font-semibold text-gray-700 transition-colors duration-500 group-hover:text-white">{review.rating.toFixed(1)} / 5</span>
              </div>
              <blockquote className="m-0 pb-6 pt-6 text-lg font-medium leading-8 text-gray-700 transition-colors duration-500 group-hover:text-white">&ldquo;{review.body}&rdquo;</blockquote>
              <figcaption className="mt-auto flex flex-col gap-1 pt-6 text-purple-500 transition-colors duration-500 group-hover:text-white">
                <strong className="text-lg font-semibold leading-7">{review.reviewer_name}</strong>
                {review.reviewer_title && <span className="text-sm leading-6">{review.reviewer_title}</span>}
              </figcaption>
            </div>
          </figure>
        ))}
      </div>
    </section>
  );
}
