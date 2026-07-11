export const PageIntro = ({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: React.ReactNode;
}) => (
  <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
    <div>
      <h1 className="page-title">{title}</h1>
      <p className="page-subtitle mt-2">{description}</p>
    </div>
    {action}
  </div>
);
