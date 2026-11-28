import Protected from '@/components/Protected';

export default function Layout({ children }) {
  return <Protected role="teacher">{children}</Protected>;
}
