import classNames from 'classnames/bind';
import styles from './HomePage.module.scss';
import { useNavigate } from 'react-router';
import { useSessionCheck } from '~/shared/hooks/useSessionCheck';
import { useEffect, useState } from 'react';
import useI18n from '~/shared/hooks/useI18n';
import useNewWorkspaceMutation from '~/features/User/Sidebar/hooks/useNewWorkspaceMutation';
import NewQAModal from '~/features/User/Sidebar/SidebarQAList/NewQAModal/NewQAModal';

const cx = classNames.bind(styles);

export function meta() {
    return [{ title: 'CoreIQ' }, { name: 'description', content: 'CoreIQ 사용자 메인페이지' }];
}

type NavCard = {
    key: 'qna' | 'summary' | 'doc_gen';
    title: string;
    description: string;
    icon: string;
    alt: string;
};

const navigationCards: NavCard[] = [
    {
        key: 'qna',
        title: 'Q&A',
        description: '질문을 이해하고 관련 답변을 빠르고 정확하게 제공합니다.',
        // path: "/qa",
        icon: '/main-qa.svg',
        alt: 'Q&A',
    },
    {
        key: 'summary',
        title: '문서 요약',
        description: '긴 텍스트를 핵심 내용 위주로 간결하게 요약해 시간을 절약합니다.',
        icon: '/main-summary.svg',
        alt: '문서 요약',
    },
    {
        key: 'doc_gen',
        title: '문서 생성',
        description: '입력한 키워드나 주제를 바탕으로 고품질의 문서를 자동으로 작성합니다.',
        // path: "/doc-gen",
        icon: '/main-docgen.svg',
        alt: '문서 생성',
    },
    
];

const adminCard ={
    title: '관리자',
    description: '시스템 설정, 사용자 관리 및 서비스 운영 현황을 체계적으로 관리합니다.',
    path: "/admin/user-management",
    icon: '/main-admin.svg',
    alt: '관리자',
};


const HomePage = () => {
    const navigate = useNavigate();
    const { user, isAdmin } = useSessionCheck();
    const { tx } = useI18n();
    const createQna = useNewWorkspaceMutation('qna');
    const createDocGen = useNewWorkspaceMutation('doc_gen');
    const createSummary = useNewWorkspaceMutation('summary');
    const [isQnaModalOpen, setIsQnaModalOpen] = useState(false);

    const handleCreateQA = (name: string) => {
        createQna.mutate(name, {
            onSuccess: () => setIsQnaModalOpen(false),
            onError: () => setIsQnaModalOpen(false),
        });
    };

    const handleCardClick = (key: NavCard['key']) => {
        if (key === 'qna') {
            setIsQnaModalOpen(true);
            return;
        }
        if (key === 'doc_gen') {
            createDocGen.mutate('auto-doc-gen');
            return;
        }
        if (key === 'summary') {
            createSummary.mutate('auto-summary');
            return;
        }
    };

    return (
        <>
            <section className={cx('home')}>
                <p className={cx('home_title')}>{tx('안녕하세요', 'Hello')} {`${user?.department}`} {tx('소속', '')} {`${user?.name} ${user?.position} `}{tx('님!', '')}</p>
                <p className={cx('home_desc')}>{tx('원하시는것을 선택하시면 도와드리겠습니다.', 'Select a service to continue.')}</p>
                <nav className={cx('home_card_wrap')}>
                    {navigationCards.map(card => {
                        const title = card.title === 'Q&A' ? 'Q&A' : tx(card.title, card.title === '문서 생성' ? 'Doc generation' : 'Summarization');
                        const desc = tx(card.description,
                            card.title === '문서 생성'
                                ? 'Generate high-quality documents from keywords or topics.'
                                : card.title === '문서 요약'
                                ? 'Summarize long texts to their key points.'
                                : 'Provide fast and accurate answers to your questions.'
                        );
                        const alt = card.alt === 'Q&A' ? 'Q&A' : tx(card.alt, card.alt === '문서 생성' ? 'Doc generation' : 'Summarization');
                        return (
                        // <Link key={card.path} className={cx('home_card')} to={card.path}>
                        <div key={card.key} className={cx('home_card')} onClick={() => handleCardClick(card.key)} style={{ cursor: 'pointer' }}>
                            <div className={cx('home_card_wrap')}>
                                <div className={cx('home_card_header')}>{title}</div>
                                <div className={cx('home_card_body')}>{desc}</div>
                            </div>
                            <div className={cx('home_card_button')}>
                                <img src={card.icon} alt={alt} />
                            </div>
                        </div>
                        // </Link>
                    )})}
                    {/* 관리자만 보이는 카드 */}
                    {isAdmin && (
                        <div 
                            className={cx('home_card')} 
                            onClick={() => navigate(adminCard.path)}
                            style={{ cursor: 'pointer' }}
                        >
                            <div className={cx('home_card_wrap')}>
                                <div className={cx('home_card_header')}>{tx(adminCard.title, 'Admin')}</div>
                                <div className={cx('home_card_body')}>{tx(adminCard.description, 'Manage settings, users, and service operations.')}</div>
                            </div>
                            <div className={cx('home_card_button')}>
                                <img src={adminCard.icon} alt={tx(adminCard.alt, 'Admin')} />
                            </div>
                        </div>
                    )}
                </nav>
            </section>
            <NewQAModal
                isOpen={isQnaModalOpen}
                onClose={() => setIsQnaModalOpen(false)}
                onSubmit={handleCreateQA}
                size="md"
                isLoading={createQna.isPending}
            />
        </>
    );
};

export default HomePage;
