// app/shared/ui/Markdown/ClientStreamdown.tsx
import classNames from 'classnames/bind';
import type { MermaidConfig } from 'mermaid';
import { Streamdown } from 'streamdown';
import styles from './ClientStreamdown.module.scss';
const cx = classNames.bind(styles);
type ClientStreamdownProps = {
    children: string;
    isAnimating?: boolean;
};
const ClientStreamdown = ({ children, isAnimating }: ClientStreamdownProps) => {
    const markdown = `
# Flowchart Example

\`\`\`mermaid
graph TD
    A[Start] --> B{Is it working?}
    B -->|Yes| C[Great!]
    B -->|No| D[Debug]
    D --> B
\`\`\`

# Sequence Diagram

\`\`\`mermaid
sequenceDiagram
    participant User
    participant API
    participant Database

    User->>API: Request data
    API->>Database: Query
    Database-->>API: Results
    API-->>User: Response
\`\`\`
  `;

    // Optional: Customize Mermaid theme and colors
    const mermaidConfig: MermaidConfig = {
        theme: 'dark',
        themeVariables: {
            primaryColor: '#ff0000',
            primaryTextColor: '#fff',
        },
    };
    return (
        <div className={cx('markdown')}>
            <Streamdown parseIncompleteMarkdown={true} components={{ p: 'div' }} shikiTheme={['github-dark', 'github-dark']}>
                {children}
            </Streamdown>
        </div>
    );
};

export default ClientStreamdown;
