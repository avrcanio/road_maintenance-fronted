// API Response Types for Customer Review

export interface Review {
  id: number;
  version: number;
  status: 'pending_review' | 'accepted' | 'change_requested';
  deadline: string; // ISO 8601 date string
  note_public: string;
}

export interface WorkItem {
  id: number;
  label: string;
  operation_type: number;
  quantity: string; // Decimal as string
  unit: string | null;
  date_performed: string | null; // ISO 8601 date string or null
}

export interface RouteLineGeometry {
  type: 'MultiPolygon' | 'Polygon' | 'LineString' | 'Point';
  coordinates: number[][][][]; // GeoJSON coordinate structure
}

export interface Geometry {
  route_line: RouteLineGeometry;
  processed_polygon: any | null; // Can be expanded when structure is known
}

export interface ReviewRequirements {
  comment_if_change_requested: boolean;
  geom_if_change_requested: boolean;
}

export interface UIHints {
  deadline_hint: string;
}

export interface CustomerReviewResponse {
  review: Review;
  work_item: WorkItem;
  geometry: Geometry;
  allowed_actions: Array<'accepted' | 'change_requested'>;
  requires: ReviewRequirements;
  data_snapshot_hash: string;
  ui: UIHints;
}

// Request Types
export interface CustomerReviewActionRequest {
  action: 'accepted' | 'change_requested';
  comment?: string; // Required when action is 'change_requested'
  geometry?: any; // Optional geometry changes
}

// API Response wrapper
export interface ApiResponse<T> {
  data: T;
  success: boolean;
  message?: string;
}



// Status mapping helpers
export const ReviewStatusText: Record<Review['status'], string> = {
  pending_review: 'Na čekanju',
  accepted: 'Prihvaćeno',
  change_requested: 'Potrebne izmjene'
};

export const ReviewStatusColors: Record<Review['status'], string> = {
  pending_review: 'bg-yellow-100 text-yellow-800 border-yellow-200',
  accepted: 'bg-green-100 text-green-800 border-green-200',
  change_requested: 'bg-red-100 text-red-800 border-red-200'
};

export const ActionLabels: Record<CustomerReviewActionRequest['action'], string> = {
  accepted: 'Prihvaćam',
  change_requested: 'Tražim izmjene'
};