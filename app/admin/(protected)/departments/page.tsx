import { AdminCrud } from '@/components/admin-crud';
import { createClient } from '@/lib/supabase-server';

export default async function DepartmentsAdmin() {
  const supabase = await createClient();

  const { data: board, error } = await supabase
    .from('board_members')
    .select('id, full_name')
    .eq('active', true)
    .order('display_order', { ascending: true });

  if (error) {
    throw new Error(error.message);
  }

  const options = (board ?? []).map((member) => ({
    label: member.full_name,
    value: member.id,
  }));

  return (
    <AdminCrud
      title="Departments"
      table="departments"
      order="name"
      orderAscending={true}
      fields={[
        {
          key: 'name',
          label: 'Department Name',
          type: 'text',
          required: true,
        },
        {
          key: 'description',
          label: 'Department Description',
          type: 'textarea',
          required: true,
        },
        {
          key: 'responsibilities',
          label: 'Responsibilities (comma separated)',
          type: 'textarea',
          required: true,
          array: true,
        },
        {
          key: 'director_id',
          label: 'Director',
          type: 'select',
          options,
        },
        {
          key: 'vice_director_id',
          label: 'Vice Director',
          type: 'select',
          options,
        },
        {
          key: 'image_url',
          label: 'Department Image',
          type: 'image',
          bucket: 'department-images',
        },
      ]}
    />
  );
}