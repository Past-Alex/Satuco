import { TESTIMONIALS } from '../data/restaurantData';
import { Testimonial } from '../types/restaurant';

/** The built-in reviews are invented examples and must never be shown to customers. */
export const isExampleReview = (review: Testimonial) => TESTIMONIALS.some((example) => example.quote === review.quote);
