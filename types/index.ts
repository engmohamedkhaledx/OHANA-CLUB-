export type BoardMember = { id:string; full_name:string; position:string; department:string|null; profile_photo_url:string|null; bio:string|null; display_order:number; active:boolean; };
export type Department = { id:string; name:string; description:string; responsibilities:string[]; image_url:string|null; director_id:string|null; vice_director_id:string|null; };
export type Event = { id:string; name:string; slug:string; description:string; date:string; time:string|null; location:string|null; event_type:string; cover_image_url:string|null; registration_link:string|null; status:'draft'|'published'; created_at:string; };
export type Achievement = { id:string; title:string; description:string|null; season:string|null; image_url:string|null; date:string|null; published:boolean; };
export type Announcement = { id:string; title:string; description:string|null; image_url:string|null; date:string; status:'draft'|'published'; };
export type GalleryAlbum = { id:string; name:string; description:string|null; cover_image_url:string|null; event_id:string|null; created_at:string; };
export type GalleryImage = { id:string; album_id:string; image_url:string; alt_text:string|null; display_order:number; };
export type RecruitmentApplication = { id:string; full_name:string; university_id:string; faculty:string; level:string; phone:string; email:string; preferred_department:string; second_choice_department:string|null; previous_experience:string|null; why_join:string; created_at:string; };
