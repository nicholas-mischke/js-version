export class Part {
  static isPositiveInteger(value, { throwError = true } = {}) {
    let result = false;

    try {
      const num = parseInt(value, 10);
      result = Number.isInteger(num) && num > 0 && String(num) === String(value);
    } catch (error) {
      result = false;
    }

    if (throwError && !result) {
      let msg = typeof throwError === "string" ? throwError : "Value must be a positive integer.";
      msg += ` Got '${value}' of type '${typeof value}'`;
      throw new TypeError(msg);
    }
    return result;
  }

  static isNonNegativeInteger(value, { throwError = true } = {}) {
    let result = false;

    try {
      const num = parseInt(value, 10);
      result = Number.isInteger(num) && num >= 0 && String(num) === String(value);
    } catch (error) {
      result = false;
    }

    if (throwError && !result) {
      let msg =
        typeof throwError === "string" ? throwError : "Value must be a non-negative integer.";
      msg += ` Got '${value}' of type '${typeof value}'`;
      throw new TypeError(msg);
    }
    return result;
  }

  constructor(version, value) {
    if (!(version instanceof Version)) {
      throw new Error("Part must be created with a Version instance");
    }
    this.version = version;

    Part.isNonNegativeInteger(value, { throwError: "Part value must be a non-negative integer." });
    this._value = parseInt(value, 10);
  }

  get value() {
    return this._value;
  }

  set value(newValue) {
    Part.isNonNegativeInteger(newValue, {
      throwError: "Cannot set value to a non-negative integer.",
    });
    this._value = parseInt(newValue, 10);
  }

  toString() {
    return String(this._value);
  }

  // Custom increment method that returns the new value
  increment(incrementBy = 1) {
    Part.isPositiveInteger(incrementBy, {
      throwError: "Increment value must be a positive integer.",
    });

    this._value += parseInt(incrementBy, 10);
    return this.value;
  }

  inc(...args) {
    return this.increment(...args);
  }

  // Custom decrement method
  decrement(decrementBy = 1) {
    Part.isPositiveInteger(decrementBy, {
      throwError: "Decrement value must be a positive integer.",
    });
    decrementBy = parseInt(decrementBy, 10);

    if (this._value - decrementBy < 0) {
      throw new Error(
        `Cannot decrement ${this.toString()} by ${decrementBy} because it would result in a negative value: ${
          this._value - decrementBy
        }`
      );
    }

    this._value -= decrementBy;
    return this.value;
  }

  dec(...args) {
    return this.decrement(...args);
  }
}

export class Major extends Part {
  constructor(version, value) {
    super(version, value);
  }

  increment(incrementBy = 1) {
    super.increment(incrementBy);

    // Reset minor and patch to 0 when major increments
    this.version.minor = 0;
    this.version.patch = 0;

    return this._value;
  }

  decrement(decrementBy = 1) {
    super.decrement(decrementBy);

    // Reset minor and patch to 0 when major increments
    this.version.minor = 0;
    this.version.patch = 0;

    return this._value;
  }
}

export class Minor extends Part {
  constructor(version, value) {
    super(version, value);
  }

  increment(incrementBy = 1) {
    super.increment(incrementBy);

    // Reset patch to 0 when minor increments
    this.version.patch = 0;

    return this._value;
  }

  decrement(decrementBy = 1) {
    super.decrement(decrementBy);

    // Reset patch to 0 when minor increments
    this.version.patch = 0;

    return this._value;
  }
}

export class Patch extends Part {}

export class Version {
  constructor(major, minor, patch) {
    let parts = [];

    if (arguments.length === 1) {
      const input = major;

      // String input (e.g. "1.2.3")
      if (typeof input === "string") {
        parts = input.split(".");
      }

      // Array input (e.g. [1, 2, 3])
      else if (Array.isArray(input)) {
        parts = input;
      }

      // Map Input (e.g. new Map([["major", 1], ["minor", 2], ["patch", 3]])
      else if (input instanceof Map) {
        parts = [input.get("major"), input.get("minor"), input.get("patch")];
      }

      // Version input (e.g. new Version(1, 2, 3))
      else if (input instanceof Version) {
        parts = [input.major.value, input.minor.value, input.patch.value];
      }

      // Object Input (e.g. { major: 1, minor: 2, patch: 3 })
      else if (
        input &&
        (input.major !== undefined || input.minor !== undefined || input.patch !== undefined)
      ) {
        parts = [input.major, input.minor, input.patch];
      }
    } else {
      parts = [major || 0, minor || 0, patch || 0];
    }

    [major, minor, patch] = parts;
    this._major = new Major(this, major);
    this._minor = new Minor(this, minor);
    this._patch = new Patch(this, patch);
    this.parts = [this._major, this._minor, this._patch];
  }

  get major() {
    return this._major;
  }

  set major(newValue) {
    this._major.value = newValue;
  }

  get minor() {
    return this._minor;
  }

  set minor(newValue) {
    this._minor.value = newValue;
  }

  get patch() {
    return this._patch;
  }

  set patch(newValue) {
    this._patch.value = newValue;
  }

  toString() {
    return `${this.major.toString()}.${this.minor.toString()}.${this.patch.toString()}`;
  }

  // Comparison methods
  #resolveOther(other) {
    try {
      return other instanceof Version ? other : new Version(other);
    } catch (error) {
      throw TypeError(`Cannot resolve other version. Got '${other}' of type '${typeof other}'`);
    }
  }

  isGreaterThan(other) {
    other = this.#resolveOther(other);

    if (this.major.value !== other.major.value) {
      return this.major.value > other.major.value;
    }

    if (this.minor.value !== other.minor.value) {
      return this.minor.value > other.minor.value;
    }

    return this.patch.value > other.patch.value;
  }

  isEqual(other) {
    other = this.#resolveOther(other);

    if (this.major.value !== other.major.value) {
      return false;
    }

    if (this.minor.value !== other.minor.value) {
      return false;
    }

    return this.patch.value === other.patch.value;
  }

  isLessThan(other) {
    other = this.#resolveOther(other);

    if (this.major.value !== other.major.value) {
      return this.major.value < other.major.value;
    }

    if (this.minor.value !== other.minor.value) {
      return this.minor.value < other.minor.value;
    }

    return this.patch.value < other.patch.value;
  }

  isGreaterThanOrEqualTo(other) {
    return this.isGreaterThan(other) || this.isEqual(other);
  }

  isLessThanOrEqualTo(other) {
    return this.isLessThan(other) || this.isEqual(other);
  }

  // Helper method to create a copy
  clone() {
    return new Version(this.major.value, this.minor.value, this.patch.value);
  }
}
