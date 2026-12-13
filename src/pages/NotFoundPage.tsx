import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { Layout } from '@/components/Layout';
import { PageTransition } from '@/components/PageTransition';
import { useDocumentHead } from '@/hooks/useDocumentHead';

export const NotFoundPage: React.FC = () => {
  useDocumentHead({
    title: 'Exhibition Room Not Found, CHITRAKATHA',
    description: 'The requested Chitrakatha exhibition page could not be found.',
    canonicalPath: '/404',
  });
  return (
    <Layout>
      <PageTransition>
        <section className="ck-container pt-16 pb-28 max-w-2xl space-y-6">
          <h1 className="ck-heading-section text-ink">This story is not in our archive.</h1>
          <p className="ck-body-lead">
            The page you requested has moved to another exhibition room.
          </p>
          <div className="pt-2">
            <Link
              to="/"
              className="ck-btn whitespace-nowrap"
            >
              <ArrowLeft size={15} strokeWidth={1.5} /> Return to exhibition
            </Link>
          </div>
        </section>
      </PageTransition>
    </Layout>
  );
};
