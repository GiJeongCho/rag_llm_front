import classNames from 'classnames/bind';
import styles from './HomePage.module.scss';
import { useNavigate } from 'react-router';
import { useSessionCheck } from '~/shared/hooks/useSessionCheck';
import { useState } from 'react';
import NewQAModal from '~/features/User/Sidebar/SidebarQAList/NewQAModal/NewQAModal';
import useNewWorkspaceMutation from '~/features/User/Sidebar/hooks/useNewWorkspaceMutation';

const cx = classNames.bind(styles);

export function meta() {
    return [{ title: 'CoreIQ' }, { name: 'description', content: 'CoreIQ 사용자 메인페이지' }];
}

const navigationCards = [
    {
        title: 'Q&A',
        description: '질문을 이해하고 관련 답변을 빠르고 정확하게 제공합니다.',
        icon: '/main-qa.svg',
        alt: 'Q&A',
    },
    {
        title: '문서 생성',
        description: '입력한 키워드나 주제를 바탕으로 고품질의 문서를 자동으로 작성합니다.',
        // path: "/doc-gen",
        icon: '/main-docgen.svg',
        alt: '문서 생성',
    },
    {
        title: '문서 요약',
        description: '긴 텍스트를 핵심 내용 위주로 간결하게 요약해 시간을 절약합니다.',
        icon: '/main-summary.svg',
        alt: '문서 요약',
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
    const [isQAModalOpen, setIsQAModalOpen] = useState(false);
    const createWorkspaceMutation = useNewWorkspaceMutation('qna');
    const createDocGenMutation = useNewWorkspaceMutation('doc_gen');
    const createSummaryMutation = useNewWorkspaceMutation('summary');

    const handleCreateQA = (name: string) => {
        createWorkspaceMutation.mutate(name, {
            onSuccess: () => {
                setIsQAModalOpen(false);
            },
            onError: error => {
                console.error('워크스페이스 생성 실패:', error);
            },
        });
    };

    const handleCreateDocGen = () => {
        createDocGenMutation.mutate('auto-doc-gen', {
            onError: error => {
                console.error('Doc Generation 워크스페이스 생성 실패:', error);
            },
        });
    };

    const handleCreateSummary = () => {
        createSummaryMutation.mutate('auto-summary', {
            onError: error => {
                console.error('Summary 워크스페이스 생성 실패:', error);
            },
        });
    };

    const isLoading = createWorkspaceMutation.isPending || createDocGenMutation.isPending || createSummaryMutation.isPending;

    const handleCardClick = (title: string) => {
        if (isLoading) return;
        
        if (title === 'Q&A') {
            setIsQAModalOpen(true);
        }
        if (title === '문서 생성') {
            handleCreateDocGen();
        }
        if (title === '문서 요약') {
            handleCreateSummary();
        }
    };

    return (
        <>
            <section className={cx('home')}>
                <p className={cx('home_title')}>안녕하세요 {`${user?.department}`} 소속 {`${user?.name} ${user?.position} `}님!</p>
                <p className={cx('home_desc')}>원하시는것을 선택하시면 도와드리겠습니다.</p>
                <nav className={cx('home_card_wrap')}>
                    {navigationCards.map(card => (
                        <div 
                            key={card.title}
                            className={cx('home_card')}
                            onClick={() => handleCardClick(card.title)}
                            style={{ cursor: 'pointer' }}
                        >
                            <div className={cx('home_card_wrap')}>
                                <div className={cx('home_card_header')}>{card.title}</div>
                                <div className={cx('home_card_body')}>{card.description}</div>
                            </div>
                            <div className={cx('home_card_button')}>
                                <img src={card.icon} alt={card.alt} />
                            </div>
                        </div>
                    ))}
                    {/* 관리자만 보이는 카드 */}
                    {isAdmin && (
                        <div 
                            className={cx('home_card')} 
                            onClick={() => navigate(adminCard.path)}
                            style={{ cursor: 'pointer' }}
                        >
                            <div className={cx('home_card_wrap')}>
                                <div className={cx('home_card_header')}>{adminCard.title}</div>
                                <div className={cx('home_card_body')}>{adminCard.description}</div>
                            </div>
                            <div className={cx('home_card_button')}>
                                <img src={adminCard.icon} alt={adminCard.alt} />
                            </div>
                        </div>
                    )}
                </nav>
            </section>

            <NewQAModal
                isOpen={isQAModalOpen}
                onClose={() => setIsQAModalOpen(false)}
                onSubmit={handleCreateQA}
                size="md"
                isLoading={createWorkspaceMutation.isPending}
            />
        </>
    );
};

export default HomePage;
