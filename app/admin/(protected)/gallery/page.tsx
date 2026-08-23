import { AdminCrud } from '@/components/admin-crud';
import { createClient } from '@/lib/supabase-server';

export default async function GalleryAdmin() {
  const supabase = await createClient();

  const [{ data: albums, error: albumsError }, { data: events }] =
    await Promise.all([
      supabase
        .from('gallery_albums')
        .select('id, name')
        .order('name'),

      supabase
        .from('events')
        .select('id, name')
        .order('date', { ascending: false }),
    ]);

  console.log('GALLERY ALBUMS:', albums);
  console.log('GALLERY ALBUMS ERROR:', albumsError);

  const albumOptions = (albums || []).map((album) => ({
    label: album.name,
    value: album.id,
  }));

  const eventOptions = (events || []).map((event) => ({
    label: event.name,
    value: event.id,
  }));

  return (
    <div>
      <AdminCrud
        title="Gallery Albums"
        table="gallery_albums"
        order="created_at"
        orderAscending={false}
        fields={[
          {
            key: 'name',
            label: 'Album Name',
            required: true,
          },
          {
            key: 'description',
            label: 'Description',
            type: 'textarea',
          },
          {
            key: 'event_id',
            label: 'Assigned Event',
            type: 'select',
            options: eventOptions,
          },
          {
            key: 'cover_image_url',
            label: 'Album Cover',
            type: 'image',
            bucket: 'gallery-images',
          },
        ]}
      />

      <div className="border-t border-white/10">
        <AdminCrud
          title="Gallery Images"
          table="gallery_images"
          order="display_order"
          fields={[
            {
              key: 'album_id',
              label: 'Album',
              type: 'select',
              options: albumOptions,
              required: true,
            },
            {
              key: 'image_url',
              label: 'Image',
              type: 'image',
              bucket: 'gallery-images',
              required: true,
            },
            {
              key: 'alt_text',
              label: 'Alt Text',
            },
            {
              key: 'display_order',
              label: 'Display Order',
              type: 'number',
            },
          ]}
        />
      </div>
    </div>
  );
}