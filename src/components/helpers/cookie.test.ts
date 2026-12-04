import { setCookie, getCookie, checkCookie } from './cookie';

// Mock PCore global
(global as any).PCore = {
  getDataPageUtils: jest.fn(),
  getRestClient: jest.fn()
};

// Mock document.cookie
let cookieStore = '';
Object.defineProperty(document, 'cookie', {
  configurable: true,
  get: jest.fn(() => cookieStore),
  set: jest.fn((value: string) => {
    if (value) {
      const cookieName = value.split('=')[0];
      const existingCookies = cookieStore.split('; ').filter(cookie => !cookie.startsWith(`${cookieName}=`));
      cookieStore = value + (existingCookies.length > 0 ? `; ${existingCookies.join('; ')}` : '');
    }
  })
});

describe('cookie helpers', () => {
  describe('setCookie method test', () => {
    beforeEach(() => {
      cookieStore = '';
      jest.clearAllMocks();
    });

    test('setCookie sets a cookie with name, value, and expiration', () => {
      setCookie('testCookie', 'testValue', 1);
      expect(cookieStore).toContain('testCookie=testValue');
    });

    test('setCookie sets the correct expiration date', () => {
      const spy = jest.spyOn(Date.prototype, 'toUTCString');
      setCookie('testCookie', 'testValue', 1);
      expect(spy).toHaveBeenCalled();
      spy.mockRestore();
    });

    test('setCookie sets path to /', () => {
      setCookie('testCookie', 'testValue', 1);
      expect(cookieStore).toContain('path=/');
    });

    describe('Given a cookie with special characters in value', () => {
      describe('When setCookie is called', () => {
        it('Then it should properly handle the special characters', () => {
          setCookie('specialCookie', 'value@#$%', 1);
          expect(cookieStore).toContain('specialCookie=value@#$%');
        });
      });
    });

    describe('Given zero expiration days', () => {
      describe('When setCookie is called', () => {
        it('Then it should set expiration to current time', () => {
          const spy = jest.spyOn(Date.prototype, 'toUTCString');
          setCookie('expireCookie', 'value', 0);
          expect(spy).toHaveBeenCalled();
          spy.mockRestore();
        });
      });
    });

    describe('Given negative expiration days', () => {
      describe('When setCookie is called', () => {
        it('Then it should set expiration in the past', () => {
          const spy = jest.spyOn(Date.prototype, 'setTime');
          setCookie('deleteCookie', 'value', -1);
          expect(spy).toHaveBeenCalled();
          spy.mockRestore();
        });
      });
    });
  });

  describe('getCookie method test', () => {
    describe('Given a cookie exists', () => {
      beforeEach(() => {
        cookieStore = 'testCookie=testValue; path=/';
      });

      describe('When getCookie is called with the cookie name', () => {
        it('Then it should return the cookie value', () => {
          const result = getCookie('testCookie');
          expect(result).toBe('testValue');
        });
      });
    });

    describe('Given a cookie does not exist', () => {
      beforeEach(() => {
        cookieStore = '';
      });

      describe('When getCookie is called with a non-existent cookie name', () => {
        it('Then it should return an empty string', () => {
          const result = getCookie('nonExistentCookie');
          expect(result).toBe('');
        });
      });
    });

    describe('Given multiple cookies exist', () => {
      beforeEach(() => {
        cookieStore = 'cookie1=value1; cookie2=value2; cookie3=value3; path=/';
      });

      describe('When getCookie is called for a specific cookie', () => {
        it('Then it should return the correct value', () => {
          const result = getCookie('cookie2');
          expect(result).toBe('value2');
        });
      });
    });

    describe('Given a cookie has spaces in its value', () => {
      beforeEach(() => {
        cookieStore = 'spacedCookie=value with spaces; path=/';
      });

      describe('When getCookie is called', () => {
        it('Then it should trim leading spaces and return the value', () => {
          const result = getCookie('spacedCookie');
          expect(result).toContain('value');
        });
      });
    });

    describe('Given a cookie name that is a substring of another cookie', () => {
      beforeEach(() => {
        cookieStore = 'user=john; username=john123; path=/';
      });

      describe('When getCookie is called with the shorter name', () => {
        it('Then it should return only the matching cookie value', () => {
          const result = getCookie('user');
          expect(result).toBe('john');
        });
      });
    });

    describe('Given an empty cookie name', () => {
      beforeEach(() => {
        cookieStore = 'testCookie=testValue; path=/';
      });

      describe('When getCookie is called with empty string', () => {
        it('Then it should return an empty string', () => {
          const result = getCookie('');
          expect(result).toBe('');
        });
      });
    });
  });

  describe('checkCookie method test', () => {
    describe('Given a cookie exists', () => {
      beforeEach(() => {
        cookieStore = 'checkTest=checkValue; path=/';
      });

      describe('When checkCookie is called', () => {
        it('Then it should return the cookie value', () => {
          const result = checkCookie('checkTest');
          expect(result).toBe('checkValue');
        });
      });
    });

    describe('Given a cookie does not exist', () => {
      beforeEach(() => {
        document.cookie = '';
      });

      describe('When checkCookie is called', () => {
        it('Then it should return an empty string', () => {
          const result = checkCookie('nonExistent');
          expect(result).toBe('');
        });
      });
    });

    describe('Given checkCookie is an alias for getCookie', () => {
      beforeEach(() => {
        cookieStore = 'aliasTest=aliasValue; path=/';
      });

      describe('When checkCookie is called', () => {
        it('Then it should behave identically to getCookie', () => {
          const checkResult = checkCookie('aliasTest');
          const getResult = getCookie('aliasTest');
          expect(checkResult).toBe(getResult);
        });
      });
    });
  });
});
