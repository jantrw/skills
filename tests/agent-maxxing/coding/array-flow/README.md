# Boundary audit

Both public queries list the distinct input array names that can escape as the result, sorted by name. The loader has already resolved lexical scopes. Values are arrays or flat records of arrays.

| Node                      | Evaluation                                                |
| ------------------------- | --------------------------------------------------------- |
| `{op:"param", name}`      | An input array                                            |
| `{op:"alias", source}`    | The value of another local                                |
| `{op:"choice", sources}`  | A possible value from the list, including loop back edges |
| `{op:"record", fields}`   | A record mapping field names to locals                    |
| `{op:"get", source, key}` | One field from a record-valued local                      |
| `{op:"copy", source}`     | A new array with the same contents                        |

Only the identity of an array crosses this boundary. A record is not an array. Missing definitions denote unresolved external data.
