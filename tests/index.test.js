import { Part, Major, Minor, Patch, Version } from "../src/index.js";

describe("Part", () => {
  let version;
  let part;

  beforeEach(() => {
    version = new Version(1, 2, 3);
    part = new Part(version, 2);
  });

  describe("value", () => {
    it("get", () => {
      expect(part.value).toBe(2);
    });

    describe("set", () => {
      it("set to positive number", () => {
        part.value = 4;
        expect(part.value).toBe(4);
      });

      it("set to positive string", () => {
        part.value = "4";
        expect(part.value).toBe(4);
      });

      it("set to negative number", () => {
        expect(() => {
          part.value = -1;
        }).toThrow();
      });
    });
  });

  test("toString", () => {
    expect(part.toString()).toBe("2");
  });

  describe("increment", () => {
    it("increment by 1", () => {
      expect(part.increment()).toBe(3);
    });

    it("increment by custom amount", () => {
      expect(part.increment(3)).toBe(5);
    });

    it("negative increment", () => {
      expect(() => {
        part.increment(-1);
      }).toThrow();
    });
  });

  describe("decrement", () => {
    it("decrement by 1", () => {
      expect(part.decrement()).toBe(1);
    });

    it("decrement by custom amount", () => {
      expect(part.decrement(2)).toBe(0);
    });

    it("negative decrement", () => {
      expect(() => {
        part.decrement(-1);
      }).toThrow();
    });

    it("decrement to negative value", () => {
      expect(() => {
        part.decrement(4);
      }).toThrow("Cannot decrement 2 by 4 because it would result in a negative value: -2");
    });
  });
});

describe("Major", () => {
  let version;
  let major;

  beforeEach(() => {
    version = new Version(2, 3, 4);
    major = version.major;
  });

  describe("increment", () => {
    it("should increment major and reset minor/patch to zero", () => {
      major.increment();
      expect(version.toString()).toBe("3.0.0");
    });
  });

  describe("decrement", () => {
    it("should decrement major and reset minor/patch to zero", () => {
      major.decrement();
      expect(version.toString()).toBe("1.0.0");
    });
  });
});

describe("Minor", () => {
  let version;
  let minor;

  beforeEach(() => {
    version = new Version(2, 3, 4);
    minor = version.minor;
  });

  describe("increment", () => {
    it("should increment minor and reset patch to zero", () => {
      minor.increment();
      expect(version.toString()).toBe("2.4.0");
    });
  });

  describe("decrement", () => {
    it("should decrement minor and reset patch to zero", () => {
      minor.decrement();
      expect(version.toString()).toBe("2.2.0");
    });
  });
});

describe("Version", () => {
  describe("Constructor", () => {
    it("should create a version object from individual numbers", () => {
      const version = new Version(1, 2, 3);
      expect(version).toBeInstanceOf(Version);
      expect(version.toString()).toBe("1.2.3");
    });

    it("should create a version object from string", () => {
      const version = new Version("1.2.3");
      expect(version).toBeInstanceOf(Version);
      expect(version.toString()).toBe("1.2.3");
    });

    it("should create a version object from array", () => {
      const version = new Version([1, 2, 3]);
      expect(version).toBeInstanceOf(Version);
      expect(version.toString()).toBe("1.2.3");
    });

    it("should create a version object from Version instance", () => {
      const version = new Version(new Version(1, 2, 3));
      expect(version).toBeInstanceOf(Version);
      expect(version.toString()).toBe("1.2.3");
    });

    it("should create a version object from plain object", () => {
      const version = new Version({ major: 1, minor: 2, patch: 3 });
      expect(version).toBeInstanceOf(Version);
      expect(version.toString()).toBe("1.2.3");
    });

    it("should create a version object from Map", () => {
      const map = new Map();
      map.set("major", 1);
      map.set("minor", 2);
      map.set("patch", 3);
      const version = new Version(map);
      expect(version).toBeInstanceOf(Version);
      expect(version.toString()).toBe("1.2.3");
    });
  });

  test("toString", () => {
    const version = new Version(1, 2, 3);
    expect(version.toString()).toBe("1.2.3");
  });

  test("clone", () => {
    const version = new Version(1, 2, 3);
    const clone = version.clone();

    expect(clone).toBeInstanceOf(Version);
    expect(clone.toString()).toBe("1.2.3");

    expect(clone).not.toBe(version);
  });

  describe("Comparison methods", () => {
    let version;
    let equalVersion;

    let higherMajorVersion;
    let lowerMajorVersion;

    let higherMinorVersion;
    let lowerMinorVersion;

    let higherPatchVersion;
    let lowerPatchVersion;

    beforeEach(() => {
      version = new Version("2.3.4");
      equalVersion = new Version("2.3.4");

      higherMajorVersion = new Version("3.0.0");
      lowerMajorVersion = new Version("1.0.0");

      higherMinorVersion = new Version("2.4.0");
      lowerMinorVersion = new Version("2.2.0");

      higherPatchVersion = new Version("2.3.5");
      lowerPatchVersion = new Version("2.3.3");
    });

    test("isGreaterThan", () => {
      expect(version.isGreaterThan(version)).toBe(false);
      expect(version.isGreaterThan(equalVersion)).toBe(false);

      expect(version.isGreaterThan(higherMajorVersion)).toBe(false);
      expect(version.isGreaterThan(lowerMajorVersion)).toBe(true);

      expect(version.isGreaterThan(higherMinorVersion)).toBe(false);
      expect(version.isGreaterThan(lowerMinorVersion)).toBe(true);

      expect(version.isGreaterThan(higherPatchVersion)).toBe(false);
      expect(version.isGreaterThan(lowerPatchVersion)).toBe(true);
    });

    test("isEqual", () => {
      expect(version.isEqual(version)).toBe(true);
      expect(version.isEqual(equalVersion)).toBe(true);

      expect(version.isEqual(higherMajorVersion)).toBe(false);
      expect(version.isEqual(lowerMajorVersion)).toBe(false);

      expect(version.isEqual(higherMinorVersion)).toBe(false);
      expect(version.isEqual(lowerMinorVersion)).toBe(false);

      expect(version.isEqual(higherPatchVersion)).toBe(false);
      expect(version.isEqual(lowerPatchVersion)).toBe(false);
    });

    test("isLessThan", () => {
      expect(version.isLessThan(version)).toBe(false);
      expect(version.isLessThan(equalVersion)).toBe(false);

      expect(version.isLessThan(higherMajorVersion)).toBe(true);
      expect(version.isLessThan(lowerMajorVersion)).toBe(false);

      expect(version.isLessThan(higherMinorVersion)).toBe(true);
      expect(version.isLessThan(lowerMinorVersion)).toBe(false);

      expect(version.isLessThan(higherPatchVersion)).toBe(true);
      expect(version.isLessThan(lowerPatchVersion)).toBe(false);
    });
  });

  describe("Integration tests", () => {
    it("should handle complex version manipulation", () => {
      const version = new Version("0.1.0");

      // Increment patch several times
      version.patch.inc(5);
      expect(version.toString()).toBe("0.1.5");

      // Increment minor (should reset patch)
      version.minor.inc();
      expect(version.toString()).toBe("0.2.0");

      // Add some patch versions
      version.patch.inc(3);
      expect(version.toString()).toBe("0.2.3");

      // Increment major (should reset minor and patch)
      version.major.inc();
      expect(version.toString()).toBe("1.0.0");
    });

    it("should handle edge cases with large numbers", () => {
      const version = new Version(999, 999, 999);
      expect(version.toString()).toBe("999.999.999");

      version.patch.inc();
      expect(version.toString()).toBe("999.999.1000");
    });

    it("should handle version comparisons in realistic scenarios", () => {
      const versions = [
        new Version("1.0.0"),
        new Version("1.0.1"),
        new Version("1.1.0"),
        new Version("2.0.0"),
      ];

      // Test ordering
      expect(versions[0].isLessThan(versions[1])).toBe(true);
      expect(versions[1].isLessThan(versions[2])).toBe(true);
      expect(versions[2].isLessThan(versions[3])).toBe(true);

      // Test that patch updates don't affect major/minor comparisons incorrectly
      const v1 = new Version("1.0.99");
      const v2 = new Version("1.1.0");
      expect(v1.isLessThan(v2)).toBe(true);
    });
  });
});
