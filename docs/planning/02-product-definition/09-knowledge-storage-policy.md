> 상위 문서: [02. 제품 정의와 정보 구조](../02-product-definition.md)

## 9. Knowledge and Storage Policy

### 9.1 Canonical Data

MVP의 기본 원칙은 local-first다.

권장 저장 방식:

- Markdown: 사람이 읽을 수 있는 프로젝트 지식과 산출물
- JSON: 프로젝트 설정, Phase / Task / Agent Instance, schema version
- SQLite 또는 index store: 검색 인덱스, Task Execution 이력, 참조 관계, 임베딩, 상태 조회용 캐시

앱은 Markdown 파일을 직접 수정 가능한 공식 UX로 강조하지 않는다. 하지만 파일은 로컬에 존재하므로 사용자가 외부에서 수정할 수 있다는 전제로 설계한다.

### 9.2 Project Folder Structure

예상 구조:

```txt
my-project/
  project.json
  phases.json
  tasks.json
  agent-instances.json

  knowledge/
    overview.md
    schema.json
    notes/
    tasks/
    artifacts/

  executions/
    <execution-id>.json

  index/
    search.db
```

프로젝트 유형별로 `knowledge/` 아래의 기본 구조가 달라진다.

도서 출판 예:

```txt
knowledge/
  book-outline.md
  audience.md
  chapters/
    chapter-01.md
    chapter-02.md
  critique/
  revisions/
  publishing-checklist.md
```

소설 쓰기 예:

```txt
knowledge/
  premise.md
  worldbuilding.md
  characters/
  plot/
  scenes/
  style-guide.md
```

개인 코딩 프로젝트 예:

```txt
knowledge/
  overview.md
  requirements.md
  decisions/
  milestones/
  implementation-checks/
  reviews/
  debugging/
  release-notes.md
```

### 9.3 File Change Policy

파일 변경 처리는 다음 정책을 따른다.

- 앱에서 편집 중이지 않은 파일이 외부에서 바뀌면 자동 재인덱싱한다.
- 앱에서 편집 중인 자료가 외부에서 바뀌면 충돌 가능 상태를 표시한다.
- 충돌 가능 상태에서는 사용자 확인 전까지 자동 덮어쓰기를 하지 않는다.
- Task Execution은 실행 시점에 사용한 입력 자료의 수정 시각 또는 버전을 기록한다.
- Agent 실행 도중 입력 자료가 바뀐 경우 실행 결과에 경고를 남길 수 있다.

MVP에서 필요한 UI 상태:

- 최신 상태
- 재인덱싱 중
- 외부 변경 감지됨
- 충돌 가능
- 재인덱싱 실패

