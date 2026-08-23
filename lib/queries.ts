import { createClient } from "./supabase-server";
export async function getPublishedEvents(limit?:number){ const s=await createClient(); let q=s.from("events").select("*").eq("status","published").order("date",{ascending:true}); if(limit) q=q.limit(limit); return q; }
export async function getBoard(){ const s=await createClient(); return s.from("board_members").select("*").eq("active",true).order("display_order"); }
export async function getDepartments(){ const s=await createClient(); return s.from("departments").select("*").order("name"); }
export async function getAchievements(){ const s=await createClient(); return s.from("achievements").select("*").eq("published",true).order("date",{ascending:false}); }
export async function getAnnouncements(limit=3){ const s=await createClient(); return s.from("announcements").select("*").eq("status","published").order("date",{ascending:false}).limit(limit); }
export async function getAlbums(){ const s=await createClient(); return s.from("gallery_albums").select("*, gallery_images(*)").order("created_at",{ascending:false}); }
