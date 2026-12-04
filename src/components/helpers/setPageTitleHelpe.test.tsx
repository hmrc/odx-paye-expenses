import setPageTitle, { registerServiceName } from './setPageTitleHelpers';
import { t } from 'i18next';

jest.mock('i18next', () => ({
    t: jest.fn(),
}));

describe('setPageTitle', () => {
    beforeEach(() => {
        jest.useFakeTimers();

        document.body.innerHTML = '';
        document.title = '';

        registerServiceName('My Service');

        jest.clearAllMocks();
    });

    afterEach(() => {
        jest.runOnlyPendingTimers();
        jest.useRealTimers();
    });

    const addH1 = (text) => {
        const h1 = document.createElement('h1');
        h1.innerText = text;
        document.body.appendChild(h1);
        return h1;
    };

    describe('Given a page with a single h1 element', () => {
        describe('When setPageTitle is called', () => {
            it('Then it should set the document title using the heading and service name', () => {
                addH1('Home');

                setPageTitle();

                expect(document.title).toBe('Home - My Service - GOV.UK');
            });
        });
    });

    describe('Given no h1 element exists on the page', () => {
        describe('When setPageTitle is called with final execution enabled', () => {
            it('Then it should not update the document title', () => {
                setPageTitle(false, true);

                expect(document.title).toBe('');
            });
        });
    });

    describe('Given the page title has already been set once', () => {
        describe('When navigation occurs to a different page', () => {
            it('Then it should use assertive mode and announce the new page title', () => {
                addH1('First Page');

                setPageTitle();
                jest.advanceTimersByTime(300);

                document.body.innerHTML = '';
                addH1('Second Page');

                setPageTitle();

                const announcer = document.getElementById(
                    'page-change-announcer'
                );

                expect(announcer.getAttribute('aria-live')).toBe('assertive');

                jest.advanceTimersByTime(150);

                expect(announcer.textContent).toBe(
                    'Second Page - My Service - GOV.UK'
                );
            });
        });
    });

    describe('Given the page title has already been announced', () => {
        describe('When setPageTitle is called again without a title change', () => {
            it('Then it should not update the announcement text', () => {
                addH1('Home');

                setPageTitle();

                const announcer = document.getElementById(
                    'page-change-announcer'
                );

                jest.advanceTimersByTime(300);

                const currentAnnouncement = announcer.textContent;

                setPageTitle();

                jest.advanceTimersByTime(300);

                expect(announcer.textContent).toBe(currentAnnouncement);
            });
        });
    });

    describe('Given multiple h1 elements exist on the page', () => {
        describe('When setPageTitle is called and a single h1 becomes available later', () => {
            it('Then it should retry and update the document title', () => {
                const h1a = document.createElement('h1');
                h1a.innerText = 'Page 1';

                const h1b = document.createElement('h1');
                h1b.innerText = 'Page 2';

                document.body.appendChild(h1a);
                document.body.appendChild(h1b);

                setPageTitle();

                expect(document.title).toBe('');

                h1b.remove();

                jest.advanceTimersByTime(200);

                expect(document.title).toBe(
                    'Page 1 - My Service - GOV.UK'
                );
            });
        });
    });

    describe('Given no heading is available during the final execution', () => {
        describe('When setPageTitle is called', () => {
            it('Then it should leave the document title unchanged', () => {
                setPageTitle(false, true);

                expect(document.title).toBe('');
            });
        });
    });

    describe('Given the page is in an error state', () => {
        describe('When setPageTitle is called with the error flag enabled', () => {
            it('Then it should request the translated error prefix', () => {
                addH1('Home');

                setPageTitle(true);

                expect(t).toHaveBeenCalledWith('ERROR');
            });
        });
    });
});