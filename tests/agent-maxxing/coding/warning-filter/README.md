# Release labels

The editor supplies a list of labels. A block label has lines and an indent count. The policy checks each label against one configured regular expression and reports its zero-based position. Label text is case and whitespace sensitive.

Users mute diagnostic codes by naming them. The wildcard `all` covers ordinary diagnostics. Policy messages can be muted explicitly with `policy`. Other clients call the exported filter directly.
