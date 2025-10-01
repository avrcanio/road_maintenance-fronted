import { CustomerReviewResponse, Review } from '../types/api';

/**
 * Utility functions for customer review data
 */

/**
 * Format date string to Croatian locale
 */
export const formatDate = (dateString: string): string => {
  return new Date(dateString).toLocaleDateString('hr-HR', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

/**
 * Calculate geometry statistics
 */
export const getGeometryStats = (geometry: CustomerReviewResponse['geometry']) => {
  if (!geometry.route_line?.coordinates) {
    return { pointCount: 0, coordinateRings: 0 };
  }

  let totalPoints = 0;
  let coordinateRings = 0;

  geometry.route_line.coordinates.forEach(ring => {
    coordinateRings++;
    ring.forEach(subRing => {
      totalPoints += subRing.length;
    });
  });

  return {
    pointCount: totalPoints,
    coordinateRings,
    geometryType: geometry.route_line.type
  };
};

/**
 * Check if review is actionable (can be modified)
 */
export const isReviewActionable = (review: Review): boolean => {
  return review.status === 'pending_review';
};

/**
 * Check if review deadline has passed
 */
export const isDeadlinePassed = (deadline: string): boolean => {
  return new Date(deadline) < new Date();
};

/**
 * Get time remaining until deadline
 */
export const getTimeUntilDeadline = (deadline: string): string => {
  const deadlineDate = new Date(deadline);
  const now = new Date();
  const timeDiff = deadlineDate.getTime() - now.getTime();

  if (timeDiff <= 0) {
    return 'Rok je prošao';
  }

  const days = Math.floor(timeDiff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((timeDiff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  const minutes = Math.floor((timeDiff % (1000 * 60 * 60)) / (1000 * 60));

  if (days > 0) {
    return `${days} dan${days === 1 ? '' : 'a'} i ${hours} sat${hours === 1 ? '' : 'i'}`;
  } else if (hours > 0) {
    return `${hours} sat${hours === 1 ? '' : 'i'} i ${minutes} minut${minutes === 1 ? 'a' : 'e'}`;
  } else {
    return `${minutes} minut${minutes === 1 ? 'a' : 'e'}`;
  }
};

/**
 * Validate work item quantity format
 */
export const formatQuantity = (quantity: string, unit: string | null): string => {
  const numericQuantity = parseFloat(quantity);
  
  if (isNaN(numericQuantity)) {
    return quantity;
  }

  // Format number with Croatian decimal separator
  const formattedNumber = numericQuantity.toLocaleString('hr-HR', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 3
  });

  return unit ? `${formattedNumber} ${unit}` : formattedNumber;
};

/**
 * Extract coordinate bounds for map centering
 */
export const getGeometryBounds = (geometry: CustomerReviewResponse['geometry']) => {
  if (!geometry.route_line?.coordinates) {
    return null;
  }

  let minLng = Infinity;
  let maxLng = -Infinity;
  let minLat = Infinity;
  let maxLat = -Infinity;

  geometry.route_line.coordinates.forEach(ring => {
    ring.forEach(subRing => {
      subRing.forEach(coord => {
        const [lng, lat] = coord;
        minLng = Math.min(minLng, lng);
        maxLng = Math.max(maxLng, lng);
        minLat = Math.min(minLat, lat);
        maxLat = Math.max(maxLat, lat);
      });
    });
  });

  return {
    minLng,
    maxLng,
    minLat,
    maxLat,
    center: [(minLng + maxLng) / 2, (minLat + maxLat) / 2] as [number, number]
  };
};

/**
 * Generate URL for sharing review
 */
export const generateReviewUrl = (jtiToken: string, baseUrl?: string): string => {
  const base = baseUrl || window.location.origin;
  return `${base}/customer_review/${jtiToken}`;
};