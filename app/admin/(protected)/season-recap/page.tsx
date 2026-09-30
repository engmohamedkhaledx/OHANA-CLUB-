    import { AdminCrud } from "@/components/admin-crud";

    export default function SeasonRecapAdmin() {
    return (
        <AdminCrud
        title="Season Recap"
        table="season_recap_sections"
        order="display_order"
        fields={[
            {
            key: "title",
            label: "Title",
            required: true,
            },
            {
            key: "description",
            label: "Description",
            type: "textarea",
            required: true,
            },
            {
            key: "display_order",
            label: "Display Order",
            type: "number",
            },
            {
            key: "image_url",
            label: "Image",
            type: "image",
            bucket: "gallery-images",
            },
            {
            key: "video_url",
            label: "Season Recap Video",
            type: "video",
            bucket: "season-recap",
            },
            {
            key: "published",
            label: "Published",
            type: "checkbox",
            },
        ]}
        />
    );
    }