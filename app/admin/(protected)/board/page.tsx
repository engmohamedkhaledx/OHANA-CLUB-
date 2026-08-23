import { AdminCrud } from '@/components/admin-crud';
import { createClient } from '@/lib/supabase-server';

export default async function BoardAdmin() {
  const supabase = await createClient();

  const { data: deps } = await supabase
    .from('departments')
    .select('name')
    .order('name');

  const options = (deps || []).map((x) => ({
    label: x.name,
    value: x.name,
  }));

  return (
    <AdminCrud
      title="Board Members"
      table="board_members"
      order="display_order"
      fields={[
        {
          key: 'full_name',
          label: 'Full Name',
          required: true,
        },
        {
          key: 'position',
          label: 'Position',
          required: true,
        },
        {
          key: 'department',
          label: 'Department',
          type: 'select',
          options,
        },
        {
          key: 'profile_photo_url',
          label: 'Profile Photo',
          type: 'image',
          bucket: 'board-images',
        },
        {
          key: 'bio',
          label: 'Bio',
          type: 'textarea',
        },
        {
          key: 'display_order',
          label: 'Display Order',
          type: 'number',
        },
        {
          key: 'active',
          label: 'Active',
          type: 'checkbox',
        },
      ]}
    />
  );
}